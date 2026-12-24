export const rulesUrl =
  'https://files.tfac.or.th/s3/file?filekey=thailand_acc_challenge%2Fdata%2F20261115-174718_d6c93104.pdf'
export const financial = 'https://acpro-std.tfac.or.th/standard/118/'
export const audit = 'https://acpro-std.tfac.or.th/standard/119/'
// The TFAC 2568 revision applies to financial reporting periods starting in 2569.
const tfac = (file: string) => 'https://eservice.tfac.or.th/get_file/index.php?file=' + file + '.pdf'
const reporting = (standard: string) => tfac(standard + '_revised_2568')
const auditing = (standard: string) => tfac('2568_' + standard)
const revenue = (id: number) => 'https://www.rd.go.th/' + id + '.html'
const accounting = 'https://www.dbd.go.th/data-storage/attachment/90abc1b16f286a88b4daae10d.pdf'
const profession = 'https://tfac.or.th/laws/2547-001/'
const cost = (topic: string) => 'https://openstax.org/books/principles-managerial-accounting/pages/' + topic
const abc = cost('6-3-calculate-activity-based-product-costs')
const cvp = cost('3-2-calculate-a-break-even-point-in-units-and-dollars')
const ais = 'https://www.isaca.org/resources/glossary'
export const sources: Record<number, string> = {
  1: reporting('TAS_36'),
  2: reporting('TFRS_10'),
  3: reporting('TAS_19'),
  4: reporting('TAS_12'),
  5: reporting('TAS_19'),
  6: reporting('TAS_7'),
  7: cost('8-2-compute-and-evaluate-materials-variances'),
  8: reporting('TAS_2'),
  9: cost('10-3-evaluate-and-determine-whether-to-make-or-buy-a-component'),
  10: cvp,
  11: cvp,
  12: abc,
  13: auditing('TSA300'),
  14: auditing('TSRS4400(Revised)'),
  15: auditing('TSA220(Revised)'),
  16: auditing('AssuranceFramework'),
  17: auditing('TSA720(Revised)'),
  18: auditing('TSA540(Revised)'),
  19: revenue(5937),
  20: revenue(828),
  21: revenue(5206),
  22: 'https://www.customs.go.th/cont_strc_simple_with_date.php?current_id=14232a32414b505f46464b49464a4f&lang=th&top_menu=menu_homepage',
  23: ais,
  24: ais,
  25: ais,
  26: ais,
  27: 'https://www.iso.org/standard/75652.html',
  28: accounting,
  29: 'https://www.dbd.go.th/data-storage/attachment/c23937b2414a61d510165735b.pdf',
  30: 'https://acpro-std.tfac.or.th/standard/6/',
  31: reporting('TAS_21'),
  32: reporting('TFRS_3'),
  33: reporting('TAS_33'),
  34: reporting('TAS_37'),
  35: abc,
  36: cost('10-2-evaluate-and-determine-whether-to-accept-or-reject-a-special-order'),
  37: abc,
  38: cost('8-3-compute-and-evaluate-labor-variances'),
  39: auditing('TSA706(Revised)'),
  40: auditing('TSA250(Revised)'),
  41: auditing('TSA701'),
  42: auditing('TSA550'),
  43: revenue(28758),
  44: revenue(23883),
  45: revenue(41068),
  46: ais,
  47: ais,
  48: 'https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-34r1.pdf',
  49: accounting,
  50: profession,
  51: reporting('TFRS_16'),
  52: reporting('TFRS_15'),
  53: cost('10-summary'),
  54: cost('8-5-describe-how-companies-use-variance-analysis'),
  55: auditing('TSA705(Revised)'),
  56: auditing('TSA501'),
  57: revenue(31558),
  58: revenue(28778),
  59: 'https://csrc.nist.gov/glossary/term/Recovery_Time_Objective',
  60: profession,
}
