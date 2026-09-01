const router = require('express').Router();
const bcrypt = require('bcryptjs');
const { z } = require('zod');
const prisma = require('../lib/prisma');
const { asyncRoute } = require('../middleware/error');

/** GET /api/shop - Shop Setting screen. */
router.get(
  '/',
  asyncRoute(async (req, res) => {
    const shop = await prisma.shop.findUnique({
      where: { id: req.shop.id },
      include: { package: true },
    });
    const { txPassword, ...rest } = shop;
    res.json({ data: { ...rest, hasTxPassword: Boolean(txPassword) } });
  })
);

const settingsSchema = z.object({
  name: z.string().min(2).optional(),
  logo: z.string().optional(),
  banner: z.string().optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional(),
  about: z.string().optional(),
});

router.patch(
  '/',
  asyncRoute(async (req, res) => {
    const data = settingsSchema.parse(req.body);
    const shop = await prisma.shop.update({ where: { id: req.shop.id }, data });
    const { txPassword, ...rest } = shop;
    res.json({ data: rest });
  })
);

const txSchema = z.object({
  currentPassword: z.string().optional(),
  newPassword: z.string().min(6, 'Transaction password must be at least 6 characters'),
});

/** POST /api/shop/transaction-password - set or change the transaction password. */
router.post(
  '/transaction-password',
  asyncRoute(async (req, res) => {
    const { currentPassword, newPassword } = txSchema.parse(req.body);
    const shop = await prisma.shop.findUnique({ where: { id: req.shop.id } });

    if (shop.txPassword) {
      if (!currentPassword) return res.status(422).json({ message: 'Current transaction password is required' });
      const ok = await bcrypt.compare(currentPassword, shop.txPassword);
      if (!ok) return res.status(422).json({ message: 'Current transaction password is incorrect' });
    }

    await prisma.shop.update({
      where: { id: shop.id },
      data: { txPassword: await bcrypt.hash(newPassword, 10) },
    });
    res.json({ message: 'Transaction password saved' });
  })
);

/** GET /api/shop/notifications - bell dropdown in the top bar. */
router.get(
  '/notifications',
  asyncRoute(async (req, res) => {
    const data = await prisma.notification.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
    res.json({ data, unread: data.filter((n) => !n.read).length });
  })
);

router.post(
  '/notifications/read',
  asyncRoute(async (req, res) => {
    await prisma.notification.updateMany({ where: { userId: req.user.id, read: false }, data: { read: true } });
    res.json({ message: 'All notifications marked as read' });
  })
);

module.exports = router;
