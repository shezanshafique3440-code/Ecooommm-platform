const router = require('express').Router();
const bcrypt = require('bcryptjs');
const { z } = require('zod');
const prisma = require('../lib/prisma');
const { asyncRoute } = require('../middleware/error');
const { paginate, meta, money } = require('../utils/helpers');

/** GET /api/finance/withdraws - Money Withdraw screen. */
router.get(
  '/withdraws',
  asyncRoute(async (req, res) => {
    const { page, perPage, skip, take } = paginate(req.query, 15);
    const where = { shopId: req.shop.id };

    const [rows, total, shop] = await Promise.all([
      prisma.withdraw.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take }),
      prisma.withdraw.count({ where }),
      prisma.shop.findUnique({ where: { id: req.shop.id } }),
    ]);

    res.json({
      data: rows,
      meta: meta(total, page, perPage),
      balance: money(shop.balance),
    });
  })
);

const withdrawSchema = z.object({
  amount: z.coerce.number().positive('Enter an amount greater than zero'),
  method: z.string().min(1).default('Bank'),
  account: z.string().optional(),
  txPassword: z.string().optional(),
});

router.post(
  '/withdraws',
  asyncRoute(async (req, res) => {
    const { amount, method, account, txPassword } = withdrawSchema.parse(req.body);
    const shop = await prisma.shop.findUnique({ where: { id: req.shop.id } });

    if (shop.txPassword) {
      if (!txPassword) return res.status(422).json({ message: 'Transaction password is required' });
      if (!(await bcrypt.compare(txPassword, shop.txPassword))) {
        return res.status(422).json({ message: 'Transaction password is incorrect' });
      }
    }
    if (amount > shop.balance) {
      return res.status(422).json({ message: `You can withdraw at most ${shop.balance.toFixed(2)}` });
    }

    const [withdraw] = await prisma.$transaction([
      prisma.withdraw.create({ data: { shopId: shop.id, amount, method, account } }),
      prisma.shop.update({ where: { id: shop.id }, data: { balance: { decrement: amount } } }),
    ]);

    res.status(201).json({ message: 'Withdraw request submitted', data: withdraw });
  })
);

/** GET /api/finance/commissions - Commission History screen. */
router.get(
  '/commissions',
  asyncRoute(async (req, res) => {
    const { page, perPage, skip, take } = paginate(req.query, 15);
    const where = { shopId: req.shop.id };

    const [rows, total, totals] = await Promise.all([
      prisma.commission.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take,
        include: { order: { select: { code: true } } },
      }),
      prisma.commission.count({ where }),
      prisma.commission.aggregate({ where, _sum: { adminAmount: true, sellerAmount: true } }),
    ]);

    res.json({
      data: rows,
      meta: meta(total, page, perPage),
      summary: {
        adminTotal: money(totals._sum.adminAmount || 0),
        sellerTotal: money(totals._sum.sellerAmount || 0),
      },
    });
  })
);

module.exports = router;
