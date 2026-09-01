const router = require('express').Router();
const { z } = require('zod');
const prisma = require('../lib/prisma');
const { asyncRoute } = require('../middleware/error');
const { paginate, meta } = require('../utils/helpers');

/** GET /api/packages - the "Premium Packages for Sellers" pricing screen. */
router.get(
  '/',
  asyncRoute(async (req, res) => {
    const [packages, shop] = await Promise.all([
      prisma.package.findMany({ orderBy: { order: 'asc' } }),
      prisma.shop.findUnique({ where: { id: req.shop.id } }),
    ]);

    res.json({
      data: packages.map((p) => ({ ...p, current: p.id === shop.packageId })),
      currentPackageId: shop.packageId,
    });
  })
);

/** GET /api/packages/purchases - "Purchase Package List". */
router.get(
  '/purchases',
  asyncRoute(async (req, res) => {
    const { page, perPage, skip, take } = paginate(req.query, 15);
    const where = { shopId: req.shop.id };

    const [rows, total] = await Promise.all([
      prisma.packagePurchase.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take,
        include: { package: { select: { id: true, name: true, colorScheme: true } } },
      }),
      prisma.packagePurchase.count({ where }),
    ]);

    res.json({ data: rows, meta: meta(total, page, perPage) });
  })
);

const purchaseSchema = z.object({
  packageId: z.string().min(1),
  paymentMethod: z.string().optional(),
});

/** POST /api/packages/purchase - buy or switch package. */
router.post(
  '/purchase',
  asyncRoute(async (req, res) => {
    const { packageId, paymentMethod } = purchaseSchema.parse(req.body);

    const [pkg, shop] = await Promise.all([
      prisma.package.findUnique({ where: { id: packageId } }),
      prisma.shop.findUnique({ where: { id: req.shop.id } }),
    ]);
    if (!pkg) return res.status(404).json({ message: 'Package not found' });
    if (shop.packageId === pkg.id) return res.status(422).json({ message: 'That is already your active package' });
    if (!pkg.isFree && shop.balance < pkg.price) {
      return res.status(422).json({
        message: `Not enough balance. This package costs ${pkg.price.toFixed(2)} and your balance is ${shop.balance.toFixed(2)}.`,
      });
    }

    const expiresAt = new Date(Date.now() + pkg.durationDays * 86400000);

    const [purchase] = await prisma.$transaction([
      prisma.packagePurchase.create({
        data: {
          shopId: shop.id,
          packageId: pkg.id,
          amount: pkg.price,
          paymentMethod: paymentMethod || (pkg.isFree ? 'Free' : 'Balance'),
          expiresAt,
        },
        include: { package: true },
      }),
      prisma.shop.update({
        where: { id: shop.id },
        data: {
          packageId: pkg.id,
          packageExpiresAt: expiresAt,
          uploadLimit: pkg.uploadLimit,
          ...(pkg.isFree ? {} : { balance: { decrement: pkg.price } }),
        },
      }),
    ]);

    res.status(201).json({ message: `${pkg.name} activated`, data: purchase });
  })
);

/** GET /api/packages/traffic - traffic package catalogue. */
router.get(
  '/traffic',
  asyncRoute(async (req, res) => {
    const data = await prisma.trafficPackage.findMany({ orderBy: { order: 'asc' } });
    res.json({ data });
  })
);

module.exports = router;
