let n = 0
export const uid = () => `e${Date.now()}${n++}`
const box = (type, x, y, w, h, fill, more) => ({ id: uid(), type, x, y, w, h, fill, opacity: 1, ...more })
const R = (x, y, w, h, fill, m) => box('rect', x, y, w, h, fill, m)
const O = (x, y, w, h, fill, m) => box('ellipse', x, y, w, h, fill, m)
export const T = (text, x, y, w, size, fill, m) => box('text', x, y, w, size * 1.25 * String(text).split('\n').length, fill, { text, size, font: 'Inter', align: 'center', line: 1.2, ...m })
export const IMG = (x, y, w, h, m) => box('image', x, y, w, h, '#d9d9d9', { src: '', zoom: 1, ...m })

// Posters are drawn on a 1080 x 1350 base. c = [background, accent, ink, second]
const POSTER = [
  (c, h, f) => [O(-200, -260, 800, 800, c[1]), O(720, 1050, 560, 560, c[3]), T('YOUR SHOP', 90, 70, 900, 36, c[2], { bold: true }), T(h, 60, 180, 960, 130, c[2], { font: f, bold: true }), IMG(240, 540, 600, 450, { radius: 40 }), T('Product name', 90, 1010, 900, 44, c[2]), T('KES 2,000  →  KES 1,499', 90, 1090, 900, 62, c[1], { bold: true }), T('Valid this week  |  0712 345 678', 90, 1240, 900, 34, c[2])],
  (c, h, f) => [R(0, 0, 1080, 620, c[1]), IMG(90, 370, 900, 560, { radius: 24 }), T(h, 60, 70, 960, 105, c[0], { font: f, bold: true }), O(780, 800, 260, 260, c[3]), T('50%\nOFF', 790, 848, 240, 70, c[0], { bold: true, font: f }), T('Product name', 90, 990, 640, 52, c[2], { align: 'left', bold: true }), T('Was KES 3,000. Now KES 1,500.', 90, 1080, 900, 38, c[2], { align: 'left' }), R(0, 1220, 1080, 130, c[2]), T('YOUR SHOP  •  0712 345 678  •  @yourshop', 40, 1262, 1000, 32, c[0])],
  (c, h, f) => [IMG(0, 0, 1080, 760), R(0, 700, 1080, 650, c[0]), R(60, 660, 420, 90, c[1], { radius: 45 }), T('YOUR SHOP', 60, 682, 420, 36, c[0], { bold: true }), T(h, 60, 800, 960, 110, c[2], { font: f, bold: true, align: 'left' }), T('Describe your offer here. Dates and terms.', 60, 1090, 960, 36, c[2], { align: 'left' }), T('From KES 999', 60, 1190, 600, 64, c[1], { align: 'left', bold: true }), T('www.yourshop.co.ke', 620, 1210, 400, 30, c[2], { align: 'right' })],
  (c, h, f) => [R(40, 40, 1000, 1270, c[1]), R(70, 70, 940, 1210, c[0]), T('YOUR SHOP', 100, 130, 880, 34, c[1], { bold: true }), T(h, 100, 220, 880, 120, c[2], { font: f }), IMG(115, 560, 410, 410, { radius: 205 }), IMG(555, 560, 410, 410, { radius: 205 }), T('Item one\nKES 450', 115, 1000, 410, 40, c[2]), T('Item two\nKES 650', 555, 1000, 410, 40, c[2]), R(300, 1150, 480, 80, c[3], { radius: 40 }), T('Order: 0712 345 678', 300, 1172, 480, 34, c[0], { bold: true })],
]
const CATS = ['Flash Sale', 'Weekend Offers', 'Black Friday', 'Christmas Offers', 'New Arrivals', 'Clearance Sale', 'Discounts', 'Buy One Get One Free', 'Supermarket', 'Fashion', 'Electronics', 'Food', 'Grand Opening', 'Limited Time', 'General']
const COLORS = [['#111111', '#C8102E', '#ffffff', '#ffb000'], ['#fff6e5', '#e4572e', '#2b2b2b', '#17bebb'], ['#0b0b0b', '#f5c518', '#ffffff', '#c8102e'], ['#0f3d2e', '#d62828', '#fff8e7', '#d4a017'], ['#f4efe9', '#3d5a80', '#1d1d1d', '#ee6c4d'], ['#ffffff', '#7b2cbf', '#1b1b1b', '#ff006e']]
const FONTS = ['Bebas Neue', 'Poppins', 'Playfair Display', 'Oswald', 'Montserrat']
export const POSTERS = CATS.flatMap((cat, i) => [0, 1].map(k => ({
  id: `p${i}-${k}`, category: cat, name: `${cat} ${k + 1}`,
  make: () => { const c = COLORS[(i + k * 3) % 6]; return { W: 1080, H: 1350, bg: c[0], bg2: '', els: POSTER[(i + k * 2) % 4](c, cat.toUpperCase().replace(' ONE GET ONE ', ' 1 GET 1 '), FONTS[(i + k) % 5]) } },
})))

// Letterheads: A4 at 1240 x 1754. c = [dark, accent]
const NAME = 'Your Company Ltd', INFO = 'P.O. Box 00000, Nairobi  •  0712 345 678  •  info@company.co.ke  •  www.company.co.ke'
const body = () => T('Date: ____________\n\nDear Sir or Madam,\n\nWrite your letter here. Select this text to edit it,\nor delete it for a blank letterhead.\n\nYours faithfully,\n\n______________________', 110, 440, 1020, 30, '#333333', { align: 'left', line: 1.5 })
const HEAD = [
  (c, f) => [R(0, 0, 1240, 250, c[0]), R(0, 250, 1240, 14, c[1]), IMG(90, 65, 130, 130), T(NAME, 260, 80, 880, 58, '#ffffff', { align: 'left', font: f, bold: true }), T('Your slogan here', 260, 165, 880, 28, '#ffffff', { align: 'left' }), R(0, 1650, 1240, 104, c[0]), T(INFO, 40, 1690, 1160, 22, '#ffffff')],
  (c, f) => [IMG(545, 60, 150, 130), T(NAME, 100, 215, 1040, 54, c[0], { font: f }), T('Your slogan here', 100, 290, 1040, 24, c[1], { italic: true }), R(420, 345, 400, 3, c[1]), R(110, 1650, 1020, 2, c[0]), T(INFO, 60, 1675, 1120, 22, c[0])],
  (c, f) => [R(0, 0, 36, 1754, c[1]), R(36, 0, 12, 1754, c[0]), IMG(950, 80, 180, 150), T(NAME, 110, 100, 800, 56, c[0], { align: 'left', font: f, bold: true }), T('Your slogan here', 110, 185, 800, 26, c[1], { align: 'left' }), T(INFO.replace(/  •  /g, '\n'), 680, 1570, 450, 24, c[0], { align: 'right', line: 1.5 })],
  (c, f) => [O(-240, -300, 620, 520, c[1]), O(-160, -340, 520, 500, c[0]), O(960, 1540, 520, 420, c[1]), IMG(430, 70, 130, 130), T(NAME, 580, 90, 560, 44, c[0], { align: 'right', font: f, bold: true }), T('Your slogan here', 580, 215, 560, 24, c[1], { align: 'right' }), T(INFO.replace('  •  www', '\nwww'), 60, 1660, 880, 22, c[0], { align: 'left' })],
  (c, f) => [R(30, 30, 1180, 1694, c[1]), R(36, 36, 1168, 1682, '#ffffff'), IMG(90, 90, 160, 160), T(NAME.toUpperCase(), 280, 110, 870, 50, c[0], { font: f, bold: true }), T('Your slogan  •  Reg. No. ________', 280, 190, 870, 24, c[1]), R(90, 290, 1060, 6, c[0]), T(INFO, 60, 1650, 1120, 22, c[0])],
  (c, f) => [R(0, 0, 420, 24, c[0]), R(420, 0, 420, 24, c[1]), R(840, 0, 400, 24, '#f2b134'), IMG(100, 90, 150, 150), T(NAME, 280, 120, 860, 54, c[0], { align: 'left', font: f, bold: true }), T('Your slogan here', 280, 200, 860, 26, c[1], { align: 'left' }), T(INFO, 60, 1680, 1120, 22, c[0]), R(0, 1730, 1240, 24, c[1])],
]
const STYLES = [['Modern Corporate', 0, '#14213d', '#C8102E', 'Poppins'], ['Minimalist', 1, '#222222', '#888888', 'Inter'], ['Executive Premium', 4, '#111111', '#b08d57', 'Playfair Display'], ['Creative Agency', 3, '#2b0a3d', '#ff4d6d', 'Montserrat'], ['Professional Business', 2, '#0b3954', '#087e8b', 'Poppins'], ['Elegant', 1, '#3c2a21', '#a67c52', 'Playfair Display'], ['Legal and Consultancy', 4, '#1b263b', '#7b6d47', 'Playfair Display'], ['Church and Organisation', 3, '#3a1d6e', '#d4a017', 'Montserrat'], ['School and Institution', 5, '#14532d', '#c8102e', 'Oswald'], ['Clean Minimal', 2, '#111111', '#C8102E', 'Inter'], ['Colourful Corporate', 5, '#1d3557', '#e63946', 'Poppins'], ['Luxury Business', 0, '#0a0a0a', '#c9a227', 'Playfair Display']]
export const LETTERHEADS = STYLES.map(([name, l, a, b, f], i) => ({ id: `l${i}`, category: 'All styles', name, make: () => ({ W: 1240, H: 1754, bg: '#ffffff', bg2: '', els: [...HEAD[l]([a, b], f), body()] }) }))
