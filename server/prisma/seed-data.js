/**
 * Reference numbers taken from the live Esellerstore seller panel, so a freshly
 * seeded database renders the same dashboard as the design.
 */

const SHOP = {
  userName: 'Riya collection',
  email: 'kapoorriya22@gmail.com',
  password: 'seller123',
  shopName: 'Fashion Lab',
  rating: 4.5,
  ratingCount: 214,
  verified: true,
  guaranteeMoney: 0,
  balance: 4820.55,
  todayViews: 1578,
  packageExpiresAt: '2031-12-21',
};

const TOTALS = {
  totalSales: 65103.29,
  totalProfit: 14822.18,
  orderCount: 140,
  delivered: 27,
  onDelivery: 113,
  cancelled: 0,
  lastMonthSales: 17714.2,
};

/** name -> product count, in the order the dashboard lists them. Sums to 3582. */
const CATEGORIES = [
  { name: 'Women Clothing & Fashion', count: 717 },
  { name: 'Men Clothing & Fashion', count: 301 },
  { name: 'Computer & Accessories', count: 416 },
  { name: 'Kids & toy', count: 193 },
  { name: 'Sports & outdoor', count: 258 },
  { name: 'Automobile & Motorcycle', count: 60 },
  { name: 'Jewelry & Watches', count: 235 },
  { name: 'phone accessories', count: 206 },
  { name: 'Home Improvement & Tools', count: 348 },
  { name: 'Home decoration & Appliance', count: 627 },
  { name: 'Toy', count: 85 },
  { name: 'Beauty, Health & Hair', count: 136 },
];

const BRANDS = [
  'LifeStride', 'Naturalizer', 'Coutgo', 'Casio', 'GRAPENT', 'onlypuff', 'Dokotoo',
  'GRACE KARIN', 'IDIFU', 'Madden Girl', 'Vince Camuto', 'The Drop', 'Amazon Essentials',
  'Hooever', 'True Classic', 'Lincove', 'UnHide', 'Woven Nook', 'Wynwood Studio', 'Latasa',
];

const PACKAGES = [
  {
    name: 'Silver Shop', price: 0, uploadLimit: 200, maxProfit: 20, durationDays: 365,
    isFree: true, autoUpgrade: false, colorScheme: 'silver', order: 1, note: null,
  },
  {
    name: 'platinum shop', price: 1999, uploadLimit: 500, maxProfit: 25, durationDays: 1825,
    isFree: false, autoUpgrade: false, colorScheme: 'platinum', order: 2, note: '.',
  },
  {
    name: 'diamond shop', price: 2999, uploadLimit: 10000, maxProfit: 30, durationDays: 2190,
    isFree: false, autoUpgrade: true, colorScheme: 'diamond', order: 3,
    note: 'Automatically upgrade when the specified sales volume is reached',
  },
];

const TRAFFIC_PACKAGES = [
  { name: 'Starter Traffic', price: 49, impressions: 10000, days: 30, order: 1 },
  { name: 'Growth Traffic', price: 149, impressions: 50000, days: 30, order: 2 },
  { name: 'Scale Traffic', price: 399, impressions: 200000, days: 60, order: 3 },
];

/** Purchase history rows, newest first, exactly as the panel lists them. */
const PURCHASE_HISTORY = [
  { packageName: 'diamond shop', monthsAgo: 1 },
  { packageName: 'diamond shop', monthsAgo: 5 },
  { packageName: 'diamond shop', monthsAgo: 9 },
  { packageName: 'Silver Shop', monthsAgo: 13 },
  { packageName: 'platinum shop', monthsAgo: 17 },
  { packageName: 'Silver Shop', monthsAgo: 22 },
];

/** Product name fragments per category, combined into believable listings. */
const PRODUCT_TEMPLATES = {
  'Women Clothing & Fashion': {
    base: [
      'onlypuff Womens Wide Leg Pants High Waisted Slacks Straight Long Work Business Trousers with Pockets',
      'GRAPENT Wide Leg Pants for Women Work Business Casual High Waisted Dress Pants Flowy Trousers Office',
      'Dokotoo Wide Leg Womens Pants 2024 Work Business High Waisted Trousers',
      'GRACE KARIN Womens Casual High Waist Pencil Pants with Bow-Knot Belt',
      'Hooever Womens Casual High Waisted Wide Leg Pants Button Up Straight Leg Trousers',
      'LifeStride Women’s, Mega Sandal',
      'Naturalizer Women’s, Brenta Sandal',
      'Coutgo Womens Pointed Toe High Heels Pumps Patent Suede Stiletto Heel Slip on Office Party Wedding Dress Shoes',
      'IDIFU IN4 High Chunky Block Heels Square Open Toe Ankle Strap Heeled Sandals',
      'Madden Girl Women’s Beella Heeled Sandal',
      'Vince Camuto Women’s Saprenda Heeled Sandal',
      'The Drop Women’s Lina Trend Heel Sandal',
      'Amazon Essentials Women’s Crossover Heeled Sandal',
      'Lifestride Women’s Giovanna 2',
      'IDIFU Women’s 3 Inch Heel Sandals for Women',
      'Latasa Women’s High Chunky Platform Heels 5.5" Height Ajustable Ankle Strap Open Toe Party Dress Wedding Sandals',
    ],
    priceRange: [28, 92],
  },
  'Men Clothing & Fashion': {
    base: [
      'True Classic mens Classic 5 pack T-shirt',
      'Men Slim Fit Stretch Chino Trousers Business Casual',
      'Mens Oxford Button Down Long Sleeve Shirt Wrinkle Free',
      'Mens Lightweight Bomber Jacket Water Resistant',
      'Mens Merino Wool Crew Neck Sweater',
      'Mens Performance Polo Shirt Moisture Wicking',
      'Mens Leather Belt Reversible Dress Casual',
    ],
    priceRange: [25, 140],
  },
  'Computer & Accessories': {
    base: [
      'Men Laptop Backpack Waterproof Large Rucksack Travel School Bag With USB',
      'Wireless Mechanical Keyboard RGB Hot Swappable 75% Layout',
      'USB-C Hub 9-in-1 Docking Station 4K HDMI Ethernet',
      'Portable SSD 1TB USB 3.2 External Solid State Drive',
      '27 inch QHD IPS Monitor 165Hz Frameless Gaming Display',
      'Ergonomic Vertical Wireless Mouse Rechargeable Silent Click',
      'Laptop Stand Aluminium Adjustable Riser Ventilated',
    ],
    priceRange: [18, 320],
  },
  'Kids & toy': {
    base: [
      'Wooden Montessori Shape Sorting Cube Learning Toy',
      'Kids Ride On Car Electric 12V with Remote Control',
      'Magnetic Building Tiles 100 Piece STEM Set',
      'Toddler Balance Bike No Pedal Adjustable Seat',
      'Kids Art Easel Double Sided Whiteboard Chalkboard',
    ],
    priceRange: [15, 180],
  },
  'Sports & outdoor': {
    base: [
      'Adjustable Dumbbell Set 5-52 lbs Quick Select',
      '4 Person Camping Tent Waterproof Instant Setup',
      'Yoga Mat Non Slip 6mm Extra Thick with Carry Strap',
      'Insulated Stainless Steel Water Bottle 32oz',
      'Resistance Bands Set 5 Levels with Door Anchor',
      'Trekking Poles Carbon Fiber Collapsible Pair',
    ],
    priceRange: [20, 260],
  },
  'Automobile & Motorcycle': {
    base: [
      'Car Phone Mount Magnetic Dashboard Air Vent Holder',
      'Motorcycle Helmet DOT Approved Full Face Modular',
      'Car Vacuum Cleaner Cordless Handheld High Power',
      'Portable Jump Starter 2000A Peak with Air Compressor',
      'All Weather Car Floor Mats Custom Fit 3 Piece',
    ],
    priceRange: [22, 240],
  },
  'Jewelry & Watches': {
    base: [
      'Casio watch gold women watches set brand luxury Waterproof Quartz watch women digital Sport ladies watch relogio feminino 68',
      'Sterling Silver Cubic Zirconia Tennis Bracelet',
      '18K Gold Plated Layered Necklace Set for Women',
      'Mens Automatic Skeleton Watch Stainless Steel Bracelet',
      'Freshwater Pearl Drop Earrings Hypoallergenic Posts',
    ],
    priceRange: [35, 420],
  },
  'phone accessories': {
    base: [
      'MagSafe Compatible Wireless Charger 15W Fast Charging Stand',
      'Clear Phone Case Shockproof Military Grade Drop Tested',
      'Tempered Glass Screen Protector 3 Pack with Install Frame',
      '20000mAh Power Bank USB-C PD 65W Laptop Charging',
      'Phone Camera Lens Kit Wide Angle Macro Clip On',
    ],
    priceRange: [12, 95],
  },
  'Home Improvement & Tools': {
    base: [
      'Cordless Drill Driver 20V Max with 2 Batteries and Case',
      'Laser Level Self Leveling Cross Line Green Beam',
      '232 Piece Home Repair Tool Kit with Storage Case',
      'Digital Caliper Stainless Steel 6 Inch IP54',
      'LED Work Light Rechargeable 5000 Lumen Tripod Stand',
    ],
    priceRange: [24, 290],
  },
  'Home decoration & Appliance': {
    base: [
      'Lincove Euro Throw Pillow Insert Square 24"x24" Pillow – Made in Canada, 100% Cotton Shell, Down Alternative Filling, Vegan-Friendly, Hypoallergenic - Decorative Couch Pillows, 1 Pack',
      'UnHide Squish Lumbar Pillow - Faux Fur Pillow - Extra Soft Throw Pillow - Rectangular Shaped, Polyester Fill - Machine Washable - Perfect for Living Room Or Bedroom - 10" x 18" - Beige Bear',
      'Wynwood Studio Retro Floral Indoor Decorative Throw Pillow, 18" x 18", Malvas',
      'Woven Nook - Modern & Luxurious 18" x 18" Decorative Boho Throw Pillow Covers - Durable Quality & Machine Washable - 100% Cotton Canvas - Margot Design - 4 Pack (18"x18")',
      'Ceramic Table Lamp Set of 2 with USB Ports and Linen Shade',
      'Blackout Curtains 2 Panels Thermal Insulated Grommet Top',
      'Air Purifier for Home Large Room True HEPA H13 Filter',
    ],
    priceRange: [18, 210],
  },
  Toy: {
    base: [
      'Remote Control Stunt Car 4WD Double Sided Rotating',
      'Plush Teddy Bear Giant 3 Foot Super Soft',
      'Wooden Train Set 100 Piece Track Compatible',
      'Interactive Robot Dog Toy with Voice Control',
    ],
    priceRange: [14, 130],
  },
  'Beauty, Health & Hair': {
    base: [
      'Ionic Hair Dryer 1875W with Diffuser and Concentrator',
      'Vitamin C Serum for Face with Hyaluronic Acid 1 fl oz',
      'Electric Facial Cleansing Brush Silicone Waterproof',
      'Hair Straightener Flat Iron Ceramic Tourmaline Plates',
      'Makeup Brush Set 16 Piece Synthetic Bristles with Case',
    ],
    priceRange: [16, 160],
  },
};

/** Variant suffixes that turn a handful of base names into thousands of listings. */
const COLORS = ['Black', 'White', 'Beige', 'Navy', 'Khaki', 'Grey', 'Rose Gold', 'Ivory', 'Olive', 'Burgundy', 'Silver', 'Champagne'];
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One Size', '36', '37', '38', '39', '40', '41'];

const CUSTOMERS = [
  'Prof. Nichole Waelchi', 'Dr. Alfonzo Rippin', 'Marlene Bergnaum', 'Kelvin Hyatt',
  'Miss Ophelia Kub', 'Antonette Wehner', 'Sallie Zieme', 'Dr. Kaci Yost', 'Zora Ratke',
  'Kirsten Ledner', 'Josefina Torphy', 'Mr. Rhett Bode', 'Alanna Legros', 'Tyrell Herzog',
  'Ada Kessler', 'Kaylin Bogisich', 'Lloyd Kertzmann', 'Erna Wisozk', 'Otho Prohaska',
  'Shania Barrows', 'Dr. Cielo Runte', 'Marcelle Kunde', 'Verner Bahringer', 'Alysa Zulauf',
];

const CITIES = [
  '9817 Padberg Circle, Port Hallieton', '482 Kerluke Ports, Lake Delaney',
  '73915 Fahey Estate, North Rileyshire', '655 Kunze Mission, West Bulah',
  '2201 Tromp Islands, Lake Rosalinda', '38874 Kris Village, South Adalberto',
];

module.exports = {
  SHOP, TOTALS, CATEGORIES, BRANDS, PACKAGES, TRAFFIC_PACKAGES, PURCHASE_HISTORY,
  PRODUCT_TEMPLATES, COLORS, SIZES, CUSTOMERS, CITIES,
};
