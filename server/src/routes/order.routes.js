const router = require('express').Router();
const { z } = require('zod');
const prisma = require('../lib/prisma');
const { asyncRoute } = require('../middleware/error');
const {
  paginate, meta, money, maskEmail, maskPhone, maskAddress,
} = require('../utils/helpers');

const DELIVERY_STATUSES = ['PENDING', 'CONFIRMED', 'ON_THE_WAY', 'DELIVERED', 'CANCELLED'];
const PAYMENT_STATUSES = ['PAID', 'UNPAID'];

/** GET /api/orders - list + the three summary cards above the table. */
router.get(
  '/',
  asyncRoute(async (req, res) => {
    const { page, perPage, skip, take } = paginate(req.query, 15);
    const shopId = req.shop.id;

    const where = {
      shopId,
      ...(req.query.code ? { code: { contains: req.query.code.trim() } } : {}),
      ...(req.query.paymentStatus ? { paymentStatus: req.query.paymentStatus } : {}),
      ...(req.query.deliveryStatus ? { deliveryStatus: req.query.deliveryStatus } : {}),
    };

    const [rows, total, totals] = await Promise.all([
      prisma.order.findMany({
        where,
        orderBy: { orderDate: 'desc' },
        skip,
        take,
        select: {
          id: true, code: true, pickupStatus: true, paymentStatus: true,
          deliveryStatus: true, total: true, profit: true, orderDate: true,
          customerName: true,
        },
      }),
      prisma.order.count({ where }),
      prisma.order.aggregate({
        where: { shopId },
        _count: { _all: true },
        _sum: { total: true, profit: true },
      }),
    ]);

    res.json({
      data: rows,
      meta: meta(total, page, perPage),
      summary: {
        totalOrders: totals._count._all,
        totalTurnover: money(totals._sum.total || 0),
        totalProfit: money(totals._sum.profit || 0),
      },
    });
  })
);

/** GET /api/orders/:id - the Order Details screen, with contact details masked. */
router.get(
  '/:id',
  asyncRoute(async (req, res) => {
    const order = await prisma.order.findFirst({
      where: { OR: [{ id: req.params.id }, { code: req.params.id }], shopId: req.shop.id },
      include: { items: true },
    });
    if (!order) return res.status(404).json({ message: 'Order not found' });

    res.json({
      data: {
        ...order,
        customerEmail: maskEmail(order.customerEmail),
        customerPhone: maskPhone(order.customerPhone),
        shippingAddress: maskAddress(order.shippingAddress),
      },
    });
  })
);

const statusSchema = z.object({
  paymentStatus: z.enum(PAYMENT_STATUSES).optional(),
  deliveryStatus: z.enum(DELIVERY_STATUSES).optional(),
  pickupStatus: z.enum(['PENDING', 'PICKED_UP']).optional(),
});

/** PATCH /api/orders/:id/status - the three controls at the top of Order Details. */
router.patch(
  '/:id/status',
  asyncRoute(async (req, res) => {
    const data = statusSchema.parse(req.body);

    const order = await prisma.order.findFirst({
      where: { id: req.params.id, shopId: req.shop.id },
    });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.deliveryStatus === 'DELIVERED' && data.deliveryStatus && data.deliveryStatus !== 'DELIVERED') {
      return res.status(422).json({ message: 'A delivered order cannot be moved back' });
    }

    const updated = await prisma.order.update({
      where: { id: order.id },
      data: {
        ...data,
        ...(data.pickupStatus === 'PICKED_UP' && !order.pickingDate ? { pickingDate: new Date() } : {}),
      },
    });

    res.json({ data: updated });
  })
);

module.exports = router;
