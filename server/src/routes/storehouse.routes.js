const router = require('express').Router();
const { z } = require('zod');
const prisma = require('../lib/prisma');
const { asyncRoute } = require('../middleware/error');
const { paginate, meta, parseJson, money } = require('../utils/helpers');

/** GET /api/storehouse - supplier catalogue with category / brand filters. */
router.get(
  '/',
  asyncRoute(async (req, res) => {
    const { page, perPage, skip, take } = paginate(req.query, 12);
    const search = (req.query.search || '').trim();

    const where = {
      ...(search ? { OR: [{ name: { contains: search } }, { barcode: { contains: search } }] } : {}),
      ...(req.query.categoryId ? { categoryId: req.query.categoryId } : {}),
      ...(req.query.brandId ? { brandId: req.query.brandId } : {}),
    };

    const [rows, total, mine] = await Promise.all([
      prisma.storehouseProduct.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take,
        include: { category: { select: { id: true, name: true } }, brand: { select: { id: true, name: true } } },
      }),
      prisma.storehouseProduct.count({ where }),
      prisma.product.findMany({ where: { shopId: req.shop.id }, select: { storehouseId: true } }),
    ]);

    const owned = new Set(mine.map((p) => p.storehouseId).filter(Boolean));

    res.json({
      data: rows.map((p) => ({
        ...p,
        images: parseJson(p.images),
        thumbnail: p.thumbnail || parseJson(p.images)[0] || null,
        alreadyAdded: owned.has(p.id),
      })),
      meta: meta(total, page, perPage),
    });
  })
);

/** Filter dropdown sources. */
router.get(
  '/filters',
  asyncRoute(async (req, res) => {
    const [categories, brands] = await Promise.all([
      prisma.category.findMany({ orderBy: { order: 'asc' }, select: { id: true, name: true } }),
      prisma.brand.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true } }),
    ]);
    res.json({ categories, brands });
  })
);

const addSchema = z.object({
  ids: z.array(z.string()).min(1, 'Select at least one product'),
  markupPercent: z.coerce.number().min(0).optional(),
});

/** POST /api/storehouse/add - "Add to My Product" / "Add all to My Product". */
router.post(
  '/add',
  asyncRoute(async (req, res) => {
    const { ids, markupPercent } = addSchema.parse(req.body);

    const shop = await prisma.shop.findUnique({ where: { id: req.shop.id }, include: { package: true } });
    const maxProfit = shop.package?.maxProfit ?? 20;
    const markup = Math.min(markupPercent ?? maxProfit, maxProfit);

    const remaining = shop.uploadLimit - shop.uploadsUsed;
    if (remaining <= 0) {
      return res.status(422).json({ message: 'Upload limit reached. Upgrade your package to add more products.' });
    }

    const existing = await prisma.product.findMany({
      where: { shopId: shop.id, storehouseId: { in: ids } },
      select: { storehouseId: true },
    });
    const owned = new Set(existing.map((p) => p.storehouseId));

    const source = await prisma.storehouseProduct.findMany({
      where: { id: { in: ids.filter((id) => !owned.has(id)) } },
    });
    const toAdd = source.slice(0, remaining);

    if (!toAdd.length) {
      return res.status(422).json({
        message: owned.size ? 'Those products are already in your shop' : 'Nothing to add',
      });
    }

    await prisma.product.createMany({
      data: toAdd.map((p) => ({
        shopId: shop.id,
        storehouseId: p.id,
        name: p.name,
        description: p.description,
        thumbnail: p.thumbnail,
        images: p.images,
        costPrice: p.costPrice,
        sellingPrice: money(p.costPrice * (1 + markup / 100)),
        stock: p.stock,
        isHot: p.isHot,
        categoryId: p.categoryId,
        brandId: p.brandId,
      })),
    });

    await prisma.shop.update({
      where: { id: shop.id },
      data: { uploadsUsed: { increment: toAdd.length } },
    });

    res.status(201).json({
      message: `${toAdd.length} product${toAdd.length > 1 ? 's' : ''} added to your shop`,
      added: toAdd.length,
      skipped: ids.length - toAdd.length,
    });
  })
);

module.exports = router;
