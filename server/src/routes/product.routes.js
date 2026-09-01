const router = require('express').Router();
const { z } = require('zod');
const prisma = require('../lib/prisma');
const { asyncRoute } = require('../middleware/error');
const { paginate, meta, parseJson, money } = require('../utils/helpers');

const shape = (p) => ({
  ...p,
  images: parseJson(p.images),
  thumbnail: p.thumbnail || parseJson(p.images)[0] || null,
});

/** GET /api/products - the seller's own catalogue, paginated + searchable. */
router.get(
  '/',
  asyncRoute(async (req, res) => {
    const { page, perPage, skip, take } = paginate(req.query, 10);
    const search = (req.query.search || '').trim();

    const where = {
      shopId: req.shop.id,
      ...(search ? { name: { contains: search } } : {}),
      ...(req.query.categoryId ? { categoryId: req.query.categoryId } : {}),
    };

    const [rows, total, shop] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take,
        include: { category: { select: { id: true, name: true } }, brand: { select: { id: true, name: true } } },
      }),
      prisma.product.count({ where }),
      prisma.shop.findUnique({ where: { id: req.shop.id }, include: { package: true } }),
    ]);

    res.json({
      data: rows.map(shape),
      meta: meta(total, page, perPage),
      uploads: {
        limit: shop.uploadLimit,
        used: shop.uploadsUsed,
        remaining: Math.max(0, shop.uploadLimit - shop.uploadsUsed),
      },
      package: shop.package ? { id: shop.package.id, name: shop.package.name, maxProfit: shop.package.maxProfit } : null,
    });
  })
);

router.get(
  '/:id',
  asyncRoute(async (req, res) => {
    const product = await prisma.product.findFirst({
      where: { id: req.params.id, shopId: req.shop.id },
      include: { category: true, brand: true, storehouse: true },
    });
    if (!product) return res.status(404).json({ message: 'Product not found in your shop' });
    res.json({ data: shape(product) });
  })
);

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().optional(),
  sellingPrice: z.coerce.number().positive().optional(),
  stock: z.coerce.number().int().min(0).optional(),
  published: z.boolean().optional(),
  isHot: z.boolean().optional(),
});

/** PATCH /api/products/:id - price/stock edits, capped by the package profit limit. */
router.patch(
  '/:id',
  asyncRoute(async (req, res) => {
    const data = updateSchema.parse(req.body);

    const product = await prisma.product.findFirst({
      where: { id: req.params.id, shopId: req.shop.id },
    });
    if (!product) return res.status(404).json({ message: 'Product not found in your shop' });

    if (data.sellingPrice !== undefined) {
      const shop = await prisma.shop.findUnique({ where: { id: req.shop.id }, include: { package: true } });
      const maxProfit = shop.package?.maxProfit ?? 20;
      const ceiling = money(product.costPrice * (1 + maxProfit / 100));
      if (data.sellingPrice > ceiling) {
        return res.status(422).json({
          message: `Your ${shop.package?.name || 'current'} package allows at most ${maxProfit}% profit. Maximum selling price is ${ceiling.toFixed(2)}.`,
        });
      }
      if (data.sellingPrice < product.costPrice) {
        return res.status(422).json({ message: 'Selling price cannot be below the storehouse cost price' });
      }
    }

    const updated = await prisma.product.update({ where: { id: product.id }, data });
    res.json({ data: shape(updated) });
  })
);

router.delete(
  '/:id',
  asyncRoute(async (req, res) => {
    const product = await prisma.product.findFirst({
      where: { id: req.params.id, shopId: req.shop.id },
    });
    if (!product) return res.status(404).json({ message: 'Product not found in your shop' });

    await prisma.product.delete({ where: { id: product.id } });
    await prisma.shop.update({
      where: { id: req.shop.id },
      data: { uploadsUsed: { decrement: 1 } },
    });
    res.json({ message: 'Product removed from your shop' });
  })
);

/** GET /api/products/reviews/all - backs the Product Reviews screen. */
router.get(
  '/reviews/all',
  asyncRoute(async (req, res) => {
    const { page, perPage, skip, take } = paginate(req.query, 15);
    const where = { shopId: req.shop.id };

    const [rows, total] = await Promise.all([
      prisma.review.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take,
        include: { product: { select: { id: true, name: true, thumbnail: true } } },
      }),
      prisma.review.count({ where }),
    ]);

    res.json({ data: rows, meta: meta(total, page, perPage) });
  })
);

module.exports = router;
