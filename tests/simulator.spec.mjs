import { test, expect } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { bank, storageKey } from '../src/exam.ts'

const app = pathToFileURL(resolve('dist/index.html')).href
test.beforeEach(async ({ page }) => {
  await page.context().setOffline(true)
  await page.addInitScript(() => {
    const now = Date.now
    window.offset = 0
    Date.now = () => now() + window.offset
    window.played = 0
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      window.played++
      return start.apply(this, args)
    }
  })
  await page.goto(app)
  await expect(page.locator('.set-card')).toHaveCount(3)
})
const jump = (page, offset) => page.evaluate((v) => (window.offset = v), offset)
test('compare choice explanations without changing the submitted answer', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 840 })
  await page.locator('.start-set').first().click()
  await page.locator('.begin').click()
  await expect(page.locator('.choice-review')).toHaveCount(0)
  await page.locator('.choice').first().click()
  const saved = () => page.evaluate((key) => localStorage.getItem(key), storageKey)
  const submitted = await saved()
  const choices = page.locator('.choice-review .choice')
  await expect(choices).toHaveCount(4)
  await expect(choices.first().locator('strong')).toHaveText('คุณเลือก')
  for (let i = 0; i < 4; i++) {
    const choice = choices.nth(i)
    const reason = choice.locator('p')
    await expect(reason).toBeHidden()
    await choice.locator('summary').click()
    await expect(reason).toBeVisible()
    await expect(reason.locator('b')).toHaveText(i + 1 === bank[0].answer ? 'ตรงกับเฉลย' : 'ไม่ตรงกับเฉลย')
  }
  await expect(page.locator('.choice[open]')).toHaveCount(4)
  await choices.last().locator('summary').press('Enter')
  await expect(choices.last().locator('p')).toBeHidden()
  await expect(choices.first().locator('p')).toBeVisible()
  await expect(page.locator('.live strong')).toHaveText('-1')
  expect(await saved()).toBe(submitted)
  await page.locator('.result-banner button').click()
  await page.keyboard.press('Enter')
  await page.keyboard.press(String(bank[1].answer))
  await expect(page.locator('.choice[open]')).toHaveCount(0)
  await expect(page.locator('.choice.right strong')).toHaveText('คุณเลือก')
  await choices.first().locator('summary').press('Space')
  await expect(choices.first().locator('p')).toBeVisible()
  await expect(page.locator('.live strong')).toHaveText('2')
})
test('gate, audio, warning levels, timeout, and scratchpad isolation', async ({ page }) => {
  await page.getByLabel('ชื่อทีม').fill('ทีมภาษี')
  await page.getByRole('button', { name: 'กติกาการซ้อม' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.locator('.start-set').first().click()
  await expect(page.locator('.prompt, .timer')).toHaveCount(0)
  await page.keyboard.press('Space')
  await expect(page.getByRole('timer')).toHaveText(/0(2:00|1:59)/)
  await page.locator('.tools button').last().click()
  await page.locator('textarea').fill('1234')
  await page.keyboard.press('1')
  await expect(page.locator('textarea')).toHaveValue('12341')
  await page.keyboard.press('Escape')
  await page.locator('.tools button').first().click()
  await page.keyboard.type('21*2=')
  await expect(page.locator('output')).toHaveText('42')
  const box = await page.locator('.handle').boundingBox()
  await page.mouse.move(box.x + 20, box.y + 20)
  await page.mouse.down()
  await page.mouse.move(145, 200)
  await page.mouse.up()
  expect((await page.locator('.popup').boundingBox()).x).toBeLessThan(150)
  await page.keyboard.press('Escape')
  await jump(page, 91000)
  await expect(page.locator('.caution .timer')).toHaveCSS('color', 'rgb(255, 191, 66)')
  await jump(page, 106000)
  await expect(page.locator('.urgent .timer')).toHaveCSS('color', 'rgb(255, 119, 119)')
  await expect.poll(() => page.evaluate(() => window.played)).toBeGreaterThan(0)
  const count = await page.evaluate(() => window.played)
  await jump(page, 120000)
  await expect(page.locator('.result-banner')).toContainText('หมดเวลา')
  await expect(page.locator('.live strong')).toHaveText('-1')
  expect(await page.evaluate(() => window.played)).toBeGreaterThan(count)
  await page.locator('.result-banner button').click()
  await page.keyboard.press('Enter')
  await page.locator('.tools button').last().click()
  await expect(page.locator('textarea')).toHaveValue('')
  await page.keyboard.press('Escape')
  await page.locator('.choice').first().click()
  await expect(page.locator('.miss p')).toHaveText(bank[1].feedback[0])
  await page.locator('.home-link').click()
  await expect(page.locator('.status').first()).toContainText('2/20')
  await page.reload()
  await expect(page.getByLabel('ชื่อทีม')).toHaveValue('ทีมภาษี')
  await page.locator('.start-set').first().click()
  await expect(page.locator('.live strong')).toHaveText('-2')
})
test('reload preserves deadline, sound off, no reset on leave', async ({ page }) => {
  await page.locator('.sound').click()
  await page.locator('.start-set').nth(1).click()
  await page.locator('.begin').click()
  const deadline = () =>
    page.evaluate((key) => JSON.parse(localStorage.getItem(key)).teams['team-'][2].run.deadline, storageKey)
  const d = await deadline()
  await page.reload()
  expect(await deadline()).toBe(d)
  await expect(page.locator('.sound')).toHaveAttribute('aria-checked', 'false')
  await page.locator('.home-link').click()
  await page.locator('.buttons-row .primary').click()
  await jump(page, 121000)
  await page.locator('.start-set').nth(1).click()
  await expect(page.locator('.result-banner')).toContainText('หมดเวลา')
  expect(await page.evaluate(() => window.played)).toBe(0)
})
for (let set = 1; set <= 3; set++)
  test('offline set ' + set + ' renders every option, scores and filters review', async ({ page }) => {
    const width = [1280, 820, 390][set - 1]
    await page.setViewportSize({ width, height: 840 })
    await page
      .locator('.start-set')
      .nth(set - 1)
      .click()
    for (let i = 0; i < 20; i++) {
      const q = bank[20 * (set - 1) + i]
      await expect(page.locator('.gate h1')).toContainText('ข้อที่ ' + (i + 1) + ' / 20')
      await page.keyboard.press('Enter')
      await expect(page.locator('.choice')).toHaveCount(4)
      const texts = await page.locator('.choice span').allTextContents()
      q.options.forEach((o, j) => expect(texts[j]).toContain(o))
      if (q.table) await expect(page.locator('tr')).toHaveCount(q.table.length)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      if (i === 1)
        await page.evaluate(() => {
          window.offset += 120000
          document.dispatchEvent(new Event('visibilitychange'))
        })
      else await page.keyboard.press(String(i === 2 ? (q.answer % 4) + 1 : q.answer))
      await expect(page.locator('.live strong')).toHaveText(String(3 * (i + 1) - 4 * Math.min(i, 2)))
      await expect(page.locator('.miss')).toHaveCount(i === 1 || i === 2 ? 1 : 0)
      await expect(page.locator('.choice-review .choice p')).toContainText(
        q.options.map((_, j) => (j + 1 === q.answer ? q.principle : q.feedback[j])),
      )
      if (q.id === 56) {
        // The full text of this option alone can fill a phone screen.
        const longChoice = page.locator('.choice').nth(2)
        await longChoice.locator('summary').click()
        await expect(longChoice.locator('p')).toBeInViewport({ ratio: 1 })
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      await page.locator('.result-banner button').click()
    }
    await expect(page.locator('.champion strong')).toContainText('52')
    await expect(page.locator('.stat-row:not(.stat-head)')).toHaveCount(6)
    await page.locator('.summary-controls .primary').click()
    await expect(page.locator('.review-picker button')).toHaveCount(2)
    await expect(page.locator('.result-banner')).toContainText('หมดเวลา')
    await expect(page.locator('.choice-text strong')).toHaveCount(0)
    await page.locator('.choice.right summary').click()
    await expect(page.locator('.choice.right p')).toBeVisible()
    await page.getByLabel('ข้อถัดไป').click()
    await expect(page.locator('.result-banner')).toContainText('ตอบผิด')
    await expect(page.locator('.choice[open]')).toHaveCount(0)
    await page.locator('.recall summary').click()
    await expect(page.locator('.recall .prompt')).toBeVisible()
    await expect(page.locator('.choice.right')).toBeVisible()
    await page.locator('.review-controls button').first().click()
    await page.locator('.home-link').click()
    await expect(page.locator('.high strong').nth(set - 1)).toHaveText('52')
    await page.locator('.extra button').last().click()
    await expect(page.locator('.champion strong')).toContainText('52')
  })
