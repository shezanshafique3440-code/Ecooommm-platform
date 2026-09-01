const router = require('express').Router();
const prisma = require('../lib/prisma');
const { asyncRoute } = require('../middleware/error');
const { money, parseJson } = require('../utils/helpers');

/** Start of day / month boundaries in server time. */
function boundaries(now = new Date()) {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfYesterday = new Date(startOfToday.getTime() - 86400000);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  return { now, startOfToday, startOfYesterday, startOfMonth, startOfLastMonth };
}

const sumTotals = (orders) => money(orders.reduce((acc, o) => acc + o.total, 0));

router.get(
  '/',
  asyncRoute(async (req, res) => {
    const shopId = req.shop.id;
    const { now, startOfToday, startOfYesterday, startOfMonth, startOfLastMonth } = boundaries();

    const [
      productCount,
      allOrders,
      deliveredCount,
      shop,
      categoryRows,
      topProducts,
      dailyStats,
    ] = await Promise.all([
      prisma.product.count({ where: { shopId } }),
      prisma.order.findMany({
        where: { shopId },
        select: { total: true, orderDate: true, deliveryStatus: true },
      }),
      prisma.order.count({ where: { shopId, deliveryStatus: 'DELIVERED' } }),
      prisma.shop.findUnique({ where: { id: shopId }, include: { package: true } }),
      prisma.product.groupBy({ by: ['categoryId'], where: { shopId }, _count: { _all: true } }),
      prisma.product.findMany({
        where: { shopId, published: true },
        orderBy: [{ sold: 'desc' }, { views: 'desc' }],
        take: 12,
        select: {
          id: true,
          name: true,
          thumbnail: true,
          images: true,
          sellingPrice: true,
          rating: true,
          ratingCount: true,
          isHot: true,
        },
      }),
      prisma.dailyStat.findMany({ where: { shopId }, orderBy: { day: 'asc' }, take: 400 }),
    ]);

    // --- sold amounts -------------------------------------------------
    const inRange = (from, to) =>
      allOrders.filter((o) => o.orderDate >= from && (!to || o.orderDate < to));

    const soldToday = sumTotals(inRange(startOfToday));
    const soldYesterday = sumTotals(inRange(startOfYesterday, startOfToday));
    const soldThisMonth = sumTotals(inRange(startOfMonth));
    const soldLastMonth = sumTotals(inRange(startOfLastMonth, startOfMonth));

    // --- order counts by delivery status ------------------------------
    // The panel labels this block "This Month" but counts the whole order book,
    // which is what the seller actually tracks day to day.
    const countBy = (status) => allOrders.filter((o) => o.deliveryStatus === status).length;

    // --- category breakdown -------------------------------------------
    const categoryIds = categoryRows.map((r) => r.categoryId).filter(Boolean);
    const categories = categoryIds.length
      ? await prisma.category.findMany({ where: { id: { in: categoryIds } } })
      : [];
    const categoryCounts = categoryRows
      .filter((r) => r.categoryId)
      .map((row) => ({
        id: row.categoryId,
        name: categories.find((c) => c.id === row.categoryId)?.name || 'Uncategorised',
        count: row._count._all,
        order: categories.find((c) => c.id === row.categoryId)?.order ?? 999,
      }))
      .sort((a, b) => a.order - b.order);

    // --- chart series: last 12 months of sales -------------------------
    const series = [];
    for (let i = 11; i >= 0; i -= 1) {
      const from = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const to = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      series.push({
        label: from.toLocaleString('en-US', { month: 'short' }),
        month: `${from.getFullYear()}-${String(from.getMonth() + 1).padStart(2, '0')}`,
        sales: sumTotals(inRange(from, to)),
        orders: inRange(from, to).length,
      });
    }

    res.json({
      shop: {
        name: shop.name,
        logo: shop.logo,
        rating: shop.rating,
        ratingCount: shop.ratingCount,
        verified: shop.verified,
        guaranteeMoney: shop.guaranteeMoney,
        balance: shop.balance,
        todayViews: shop.todayViews,
      },
      stats: {
        products: productCount,
        totalOrders: deliveredCount,
        totalSales: sumTotals(allOrders),
        todayViews: shop.todayViews,
      },
      sold: {
        today: soldToday,
        yesterday: soldYesterday,
        thisMonth: soldThisMonth,
        lastMonth: soldLastMonth,
      },
      ordersByStatus: {
        new: countBy('PENDING') + countBy('CONFIRMED'),
        cancelled: countBy('CANCELLED'),
        onDelivery: countBy('ON_THE_WAY'),
        delivered: countBy('DELIVERED'),
      },
      categoryCounts,
      package: shop.package
        ? {
            id: shop.package.id,
            name: shop.package.name,
            uploadLimit: shop.uploadLimit,
            uploadsUsed: shop.uploadsUsed,
            maxProfit: shop.package.maxProfit,
            colorScheme: shop.package.colorScheme,
            expiresAt: shop.packageExpiresAt,
          }
        : null,
      topProducts: topProducts.map((p) => ({
        ...p,
        images: parseJson(p.images),
        thumbnail: p.thumbnail || parseJson(p.images)[0] || null,
      })),
      chart: { series, daily: dailyStats.slice(-30) },
    });
  })
);

module.exports = router;
