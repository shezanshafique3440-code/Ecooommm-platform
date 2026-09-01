/* eslint-disable no-console */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const D = require('./seed-data');

const prisma = new PrismaClient();

// ---------------------------------------------------------------- utilities

/** Deterministic PRNG so re-seeding reproduces the same demo shop. */
let seedState = 20260901;
function rand() {
  seedState = (seedState * 1664525 + 1013904223) % 4294967296;
  return seedState / 4294967296;
}
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const between = (min, max) => min + rand() * (max - min);
const intBetween = (min, max) => Math.floor(between(min, max + 1));
const round2 = (n) => Math.round(n * 100) / 100;

const slugify = (t) =>
  String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);

const photo = (seed) => `https://picsum.photos/seed/${encodeURIComponent(seed)}/500/500`;

/**
 * Splits `total` across `n` slices that sum back to `total` exactly (to the cent).
 * Random weights keep the spread realistic; the last slice absorbs rounding drift.
 */
function allocate(total, n, minWeight = 0.5, maxWeight = 2) {
  const weights = Array.from({ length: n }, () => between(minWeight, maxWeight));
  const weightSum = weights.reduce((a, b) => a + b, 0);
  const slices = weights.map((w) => round2((w / weightSum) * total));
  const drift = round2(total - slices.reduce((a, b) => a + b, 0));
  slices[n - 1] = round2(slices[n - 1] + drift);
  return slices;
}

function orderCode(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}${m}${d}-${String(intBetween(10000000, 99999999))}`;
}

/** Hero listings in the order the panel lists them, newest first. */
const PINNED = [
  ['Casio watch gold women watches set brand luxury Waterproof Quartz watch women digital Sport ladies watch relogio feminino 68', 'Jewelry & Watches', 265.18, true],
  ['Casio watch gold women watches set brand luxury Waterproof Quartz watch women digital Sport ladies watch relogio feminino 68', 'Jewelry & Watches', 265.18, true],
  ['Casio watch gold women watches set brand luxury Waterproof Quartz watch women digital Sport ladies watch relogio feminino 68', 'Jewelry & Watches', 265.18, true],
  ['Men Laptop Backpack Waterproof Large Rucksack Travel School Bag With USB', 'Computer & Accessories', 38],
  ['Men Laptop Backpack Waterproof Large Rucksack Travel School Bag With USB', 'Computer & Accessories', 38],
  ['Hooever Womens Casual High Waisted Wide Leg Pants Button Up Straight Leg Trousers', 'Women Clothing & Fashion', 39],
  ['Hooever Womens Casual High Waisted Wide Leg Pants Button Up Straight Leg Trousers', 'Women Clothing & Fashion', 39],
  ['True Classic mens Classic 5 pack T-shirt', 'Men Clothing & Fashion', 89],
  ['True Classic mens Classic 5 pack T-shirt', 'Men Clothing & Fashion', 89],
  ['GRAPENT Wide Leg Pants for Women Work Business Casual High Waisted Dress Pants Flowy Trousers Office', 'Women Clothing & Fashion', 34],
  ['onlypuff Womens Wide Leg Pants High Waisted Slacks Straight Long Work Business Trousers with Pockets', 'Women Clothing & Fashion', 38],
  ['LifeStride Women’s, Mega Sandal', 'Women Clothing & Fashion', 38.77],
  ['Naturalizer Women’s, Brenta Sandal', 'Women Clothing & Fashion', 55],
  ['Coutgo Womens Pointed Toe High Heels Pumps Patent Suede Stiletto Heel Slip on Office Party Wedding Dress Shoes', 'Women Clothing & Fashion', 44],
  ['Dokotoo Wide Leg Womens Pants 2024 Work Business High Waisted Trousers', 'Women Clothing & Fashion', 34.15],
  ['GRACE KARIN Womens Casual High Waist Pencil Pants with Bow-Knot Belt', 'Women Clothing & Fashion', 34.6154],
  ['IDIFU IN4 High Chunky Block Heels Square Open Toe Ankle Strap Heeled Sandals', 'Women Clothing & Fashion', 30],
  ['Latasa Women’s High Chunky Platform Heels 5.5\" Height Ajustable Ankle Strap Open Toe Party Dress Wedding Sandals', 'Women Clothing & Fashion', 41],
  ['GRAPENT Wide Leg Pants for Women Work Business Casual High Waisted Dress Pants Flowy Trousers Office', 'Women Clothing & Fashion', 34],
  ['onlypuff Womens Wide Leg Pants High Waisted Slacks Straight Long Work Business Trousers with Pockets', 'Women Clothing & Fashion', 38],
  ['Lincove Euro Throw Pillow Insert Square 24\"x24\" Pillow – Made in Canada, 100% Cotton Shell, Down Alternative Filling, Vegan-Friendly, Hypoallergenic - Decorative Couch Pillows, 1 Pack', 'Home decoration & Appliance', 44],
  ['Madden Girl Women’s Beella Heeled Sandal', 'Women Clothing & Fashion', 40],
  ['IDIFU Women’s 3 Inch Heel Sandals for Women', 'Women Clothing & Fashion', 32],
  ['The Drop Women’s Lina Trend Heel Sandal', 'Women Clothing & Fashion', 59],
  ['UnHide Squish Lumbar Pillow - Faux Fur Pillow - Extra Soft Throw Pillow - Rectangular Shaped, Polyester Fill - Machine Washable - Perfect for Living Room Or Bedroom - 10\" x 18\" - Beige Bear', 'Home decoration & Appliance', 45],
  ['Amazon Essentials Women’s Crossover Heeled Sandal', 'Women Clothing & Fashion', 33],
  ['Wynwood Studio Retro Floral Indoor Decorative Throw Pillow, 18\" x 18\", Malvas', 'Home decoration & Appliance', 34],
  ['Lifestride Women’s Giovanna 2', 'Women Clothing & Fashion', 37],
  ['Vince Camuto Women’s Saprenda Heeled Sandal', 'Women Clothing & Fashion', 64],
  ['Woven Nook - Modern & Luxurious 18\" x 18\" Decorative Boho Throw Pillow Covers - Durable Quality & Machine Washable - 100% Cotton Canvas - Margot Design - 4 Pack (18\"x18\")', 'Home decoration & Appliance', 50],
];

/** Carousel order on the dashboard, highest `sold` first. */
const TOP_SELLERS = [
  'onlypuff Womens Wide Leg Pants',
  'LifeStride Women’s, Mega Sandal',
  'Naturalizer Women’s, Brenta Sandal',
  'Coutgo Womens Pointed Toe High Heels',
  'Casio watch gold women watches',
  'Dokotoo Wide Leg Womens Pants',
  'GRACE KARIN Womens Casual High Waist',
  'IDIFU IN4 High Chunky Block Heels',
  'Latasa Women’s High Chunky Platform',
  'True Classic mens Classic 5 pack',
  'Men Laptop Backpack Waterproof',
  'GRAPENT Wide Leg Pants for Women',
];

const MARKUP = 1.3; // diamond package: 30% max profit

// ---------------------------------------------------------------- seeding

async function reset() {
  // Child rows first so foreign keys stay satisfied.
  const models = [
    'ticketReply', 'supportTicket', 'message', 'conversation', 'productQuery',
    'uploadedFile', 'commission', 'withdraw', 'refundRequest', 'orderItem', 'order',
    'review', 'dailyStat', 'packagePurchase', 'product', 'storehouseProduct',
    'trafficPackage', 'notification', 'shop', 'user', 'package', 'brand', 'category',
  ];
  for (const model of models) await prisma[model].deleteMany();
}

async function seedTaxonomy() {
  const categories = [];
  for (const [i, c] of D.CATEGORIES.entries()) {
    categories.push(
      await prisma.category.create({
        data: { name: c.name, slug: slugify(c.name), order: i + 1 },
      })
    );
  }

  const brands = [];
  for (const name of D.BRANDS) {
    brands.push(await prisma.brand.create({ data: { name, slug: slugify(name) } }));
  }

  const packages = [];
  for (const p of D.PACKAGES) packages.push(await prisma.package.create({ data: p }));

  await prisma.trafficPackage.createMany({ data: D.TRAFFIC_PACKAGES });

  return { categories, brands, packages };
}

async function seedSeller(packages) {
  const diamond = packages.find((p) => p.name === 'diamond shop');
  const totalProducts = D.CATEGORIES.reduce((a, c) => a + c.count, 0);

  const user = await prisma.user.create({
    data: {
      name: D.SHOP.userName,
      email: D.SHOP.email,
      password: await bcrypt.hash(D.SHOP.password, 10),
      role: 'SELLER',
      shop: {
        create: {
          name: D.SHOP.shopName,
          slug: slugify(D.SHOP.shopName),
          email: D.SHOP.email,
          verified: D.SHOP.verified,
          rating: D.SHOP.rating,
          ratingCount: D.SHOP.ratingCount,
          guaranteeMoney: D.SHOP.guaranteeMoney,
          balance: D.SHOP.balance,
          todayViews: D.SHOP.todayViews,
          packageId: diamond.id,
          packageExpiresAt: new Date(`${D.SHOP.packageExpiresAt}T00:00:00Z`),
          uploadLimit: diamond.uploadLimit,
          uploadsUsed: totalProducts,
        },
      },
    },
    include: { shop: true },
  });

  return { user, shop: user.shop, diamond };
}

/** Builds one product row; `pinnedCost` keeps the hero listings on their exact prices. */
function buildProduct(shopId, name, category, brands, pinnedCost, isHot = false) {
  const template = D.PRODUCT_TEMPLATES[category.name];
  const [lo, hi] = template ? template.priceRange : [20, 150];
  const cost = pinnedCost ?? intBetween(Math.ceil(lo), Math.floor(hi));
  const brand = pick(brands);
  const seed = `${slugify(name).slice(0, 30)}-${Math.floor(rand() * 1e6)}`;

  return {
    shopId,
    name,
    description: `${name}. Shipped from the Esellerstore central storehouse with tracked delivery.`,
    thumbnail: photo(seed),
    images: JSON.stringify([photo(seed), photo(`${seed}-b`), photo(`${seed}-c`)]),
    costPrice: round2(cost),
    sellingPrice: round2(cost * MARKUP),
    stock: intBetween(5, 400),
    isHot,
    published: true,
    rating: 0,
    ratingCount: 0,
    views: intBetween(0, 900),
    sold: intBetween(0, 40),
    categoryId: category.id,
    brandId: brand.id,
  };
}

async function seedProducts(shop, categories, brands) {
  const byName = Object.fromEntries(categories.map((c) => [c.name, c]));
  const rows = [];

  // Filler catalogue: variant names generated from the per-category templates.
  for (const { name: catName, count } of D.CATEGORIES) {
    const category = byName[catName];
    const bases = D.PRODUCT_TEMPLATES[catName].base;
    const pinnedInCategory = PINNED.filter((p) => p[1] === catName).length;

    for (let i = 0; i < count - pinnedInCategory; i += 1) {
      const base = bases[i % bases.length];
      const suffix = i < bases.length ? '' : ` - ${pick(D.COLORS)}, ${pick(D.SIZES)}`;
      rows.push(buildProduct(shop.id, `${base}${suffix}`, category, brands));
    }
  }

  await prisma.product.createMany({ data: rows });

  // Hero listings are inserted last so they sit at the top of the newest-first table.
  const pinnedRows = [];
  for (const [name, catName, cost, isHot] of PINNED) {
    pinnedRows.push(buildProduct(shop.id, name, byName[catName], brands, cost, Boolean(isHot)));
  }
  // Inserted oldest-last with explicit, staggered timestamps so the newest-first
  // table renders PINNED[0] as row 1 no matter how fast the inserts run.
  const created = [];
  const base = Date.now();
  for (const [i, row] of [...pinnedRows].reverse().entries()) {
    const record = await prisma.product.create({
      data: { ...row, createdAt: new Date(base + i * 60000) },
      select: { id: true, name: true },
    });
    created.unshift(record);
  }

  // Rank the carousel exactly like the reference dashboard. Only the hero rows are
  // eligible, so a generated variant sharing a base name cannot take the slot.
  const taken = new Set();
  for (const [rank, fragment] of TOP_SELLERS.entries()) {
    const match = created.find((p) => p.name.includes(fragment) && !taken.has(p.id));
    if (!match) continue;
    taken.add(match.id);
    await prisma.product.update({
      where: { id: match.id },
      data: { sold: 2000 - rank * 50, views: 5000 - rank * 100 },
    });
  }
  // Everything else stays well below the hero rows in the ranking.
  await prisma.product.updateMany({
    where: { shopId: shop.id, id: { notIn: [...taken] } },
    data: { sold: 0 },
  });

  return prisma.product.findMany({
    where: { shopId: shop.id },
    select: { id: true, name: true, thumbnail: true, costPrice: true, sellingPrice: true },
  });
}

/** Mirrors part of the seller catalogue into the shared supplier storehouse. */
async function seedStorehouse(categories, brands) {
  const rows = [];
  let n = 0;
  for (const { name: catName } of D.CATEGORIES) {
    const category = categories.find((c) => c.name === catName);
    const bases = D.PRODUCT_TEMPLATES[catName].base;

    for (let i = 0; i < 30; i += 1) {
      const base = bases[i % bases.length];
      const suffix = i < bases.length ? '' : ` - ${pick(D.COLORS)}, ${pick(D.SIZES)}`;
      const [lo, hi] = D.PRODUCT_TEMPLATES[catName].priceRange;
      const seed = `sh-${n}`;
      n += 1;

      rows.push({
        name: `${base}${suffix}`,
        barcode: `EST${String(1000000 + n)}`,
        description: `${base} supplied through the Esellerstore central storehouse.`,
        thumbnail: photo(seed),
        images: JSON.stringify([photo(seed), photo(`${seed}-b`)]),
        costPrice: round2(intBetween(Math.ceil(lo), Math.floor(hi))),
        stock: intBetween(20, 900),
        isHot: rand() > 0.9,
        categoryId: category.id,
        brandId: pick(brands).id,
      });
    }
  }
  await prisma.storehouseProduct.createMany({ data: rows });
  return rows.length;
}

/**
 * Creates the order book so the dashboard and orders screen show the reference
 * figures: 140 orders, 65,103.29 turnover, 14,822.18 profit, nothing this month
 * and 17,714.20 in the previous month.
 */
async function seedOrders(shop, products) {
  const now = new Date();
  const lastMonthCount = 30;
  const olderCount = D.TOTALS.orderCount - lastMonthCount;

  const lastMonthTotals = allocate(D.TOTALS.lastMonthSales, lastMonthCount);
  const olderTotals = allocate(round2(D.TOTALS.totalSales - D.TOTALS.lastMonthSales), olderCount);

  // Order dates: none in the current month, one block in the previous month,
  // the rest spread across the eleven months before that.
  const dated = [];
  const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  lastMonthTotals.forEach((total) => {
    const day = intBetween(1, new Date(now.getFullYear(), now.getMonth(), 0).getDate());
    dated.push({ total, date: new Date(prevMonth.getFullYear(), prevMonth.getMonth(), day, intBetween(8, 20), intBetween(0, 59)) });
  });
  olderTotals.forEach((total) => {
    const monthsBack = intBetween(2, 12);
    const base = new Date(now.getFullYear(), now.getMonth() - monthsBack, 1);
    const day = intBetween(1, 28);
    dated.push({ total, date: new Date(base.getFullYear(), base.getMonth(), day, intBetween(8, 20), intBetween(0, 59)) });
  });
  dated.sort((a, b) => a.date - b.date);

  // Profits: plausible per-order margins, rescaled so the book totals exactly.
  const rawProfits = dated.map((o) => o.total * between(0.18, 0.28));
  const scale = D.TOTALS.totalProfit / rawProfits.reduce((a, b) => a + b, 0);
  const profits = rawProfits.map((p) => round2(p * scale));
  profits[profits.length - 1] = round2(
    profits[profits.length - 1] + (D.TOTALS.totalProfit - profits.reduce((a, b) => a + b, 0))
  );

  // Delivery mix: the 27 most recent orders are delivered, the rest are on the way.
  const deliveredFrom = dated.length - D.TOTALS.delivered;

  for (const [index, entry] of dated.entries()) {
    const { total, date } = entry;
    const profit = profits[index];
    const storehousePrice = round2(total - profit);
    const delivered = index >= deliveredFrom;

    // Line items priced so they add back up to the order total and profit.
    const itemCount = intBetween(1, 4);
    const itemPrices = allocate(total, itemCount);
    const itemCosts = allocate(storehousePrice, itemCount);
    const chosen = Array.from({ length: itemCount }, () => pick(products));

    const pickingDate = new Date(date.getTime() + intBetween(1, 4) * 86400000);

    await prisma.order.create({
      data: {
        code: orderCode(date),
        shopId: shop.id,
        customerName: pick(D.CUSTOMERS),
        customerEmail: `${slugify(pick(D.CUSTOMERS)).slice(0, 8)}${intBetween(10, 99)}@example.com`,
        customerPhone: `+50${intBetween(10000000, 99999999)}`,
        shippingAddress: `${pick(D.CITIES)}, ${intBetween(10000, 99999)}`,
        paymentMethod: 'Cash',
        paymentStatus: 'PAID',
        deliveryStatus: delivered ? 'DELIVERED' : 'ON_THE_WAY',
        pickupStatus: 'PICKED_UP',
        storehousePrice,
        profit,
        subTotal: total,
        tax: 0,
        shipping: 0,
        coupon: 0,
        total,
        orderDate: date,
        pickingDate,
        estimatedArrival: new Date(pickingDate.getTime() + intBetween(3, 10) * 86400000),
        items: {
          create: chosen.map((product, i) => ({
            productId: product.id,
            name: product.name,
            thumbnail: product.thumbnail,
            quantity: 1,
            price: itemPrices[i],
            costPrice: itemCosts[i],
          })),
        },
      },
    });
  }

  return dated.length;
}

async function seedHistory(shop, packages) {
  const byName = Object.fromEntries(packages.map((p) => [p.name, p]));
  const now = new Date();

  for (const row of D.PURCHASE_HISTORY) {
    const pkg = byName[row.packageName];
    const created = new Date(now.getFullYear(), now.getMonth() - row.monthsAgo, intBetween(1, 28));
    await prisma.packagePurchase.create({
      data: {
        shopId: shop.id,
        packageId: pkg.id,
        amount: pkg.price,
        paymentMethod: pkg.isFree ? 'Free' : 'Balance',
        approved: true,
        expiresAt: new Date(created.getTime() + pkg.durationDays * 86400000),
        createdAt: created,
      },
    });
  }

  // Commission rows mirror the delivered orders.
  const orders = await prisma.order.findMany({
    where: { shopId: shop.id, deliveryStatus: 'DELIVERED' },
    select: { id: true, total: true, profit: true, orderDate: true },
  });
  await prisma.commission.createMany({
    data: orders.map((o) => ({
      shopId: shop.id,
      orderId: o.id,
      orderAmount: o.total,
      adminAmount: round2(o.profit * 0.1),
      sellerAmount: round2(o.profit * 0.9),
      createdAt: o.orderDate,
    })),
  });

  // Per-day chart data for the last 30 days.
  const daily = [];
  for (let i = 29; i >= 0; i -= 1) {
    const d = new Date(now.getTime() - i * 86400000);
    daily.push({
      shopId: shop.id,
      day: d.toISOString().slice(0, 10),
      sales: 0,
      orders: 0,
      views: intBetween(400, 1800),
    });
  }
  await prisma.dailyStat.createMany({ data: daily });

  await prisma.notification.createMany({
    data: [
      { userId: shop.userId, title: 'Your shop passed verification', body: 'Fashion Lab is now a verified Esellerstore seller.', createdAt: new Date(now.getTime() - 8 * 86400000) },
      { userId: shop.userId, title: 'Diamond package activated', body: 'Product upload limit raised to 10000.', createdAt: new Date(now.getTime() - 30 * 86400000) },
      { userId: shop.userId, title: '113 orders are on the way', body: 'Track them from the Orders screen.', createdAt: new Date(now.getTime() - 2 * 86400000) },
    ],
  });
}

async function main() {
  console.log('Resetting database...');
  await reset();

  console.log('Seeding categories, brands and packages...');
  const { categories, brands, packages } = await seedTaxonomy();

  console.log('Creating seller account...');
  const { shop } = await seedSeller(packages);

  console.log('Seeding storehouse...');
  const storehouseCount = await seedStorehouse(categories, brands);

  console.log(`Seeding ${D.CATEGORIES.reduce((a, c) => a + c.count, 0)} products...`);
  const products = await seedProducts(shop, categories, brands);

  console.log(`Seeding ${D.TOTALS.orderCount} orders...`);
  const orderCount = await seedOrders(shop, products);

  console.log('Seeding purchase, commission and notification history...');
  await seedHistory(shop, packages);

  const check = await prisma.order.aggregate({ _sum: { total: true, profit: true }, _count: { _all: true } });
  console.log('\nSeed complete');
  console.log('---------------------------------------------');
  console.log(`  Sign in  : ${D.SHOP.email} / ${D.SHOP.password}`);
  console.log(`  Products : ${products.length}`);
  console.log(`  Storehouse: ${storehouseCount}`);
  console.log(`  Orders   : ${check._count._all} (expected ${orderCount})`);
  console.log(`  Turnover : ${round2(check._sum.total)} (expected ${D.TOTALS.totalSales})`);
  console.log(`  Profit   : ${round2(check._sum.profit)} (expected ${D.TOTALS.totalProfit})`);
  console.log('---------------------------------------------');
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
