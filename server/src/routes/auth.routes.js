const router = require('express').Router();
const bcrypt = require('bcryptjs');
const { z } = require('zod');
const prisma = require('../lib/prisma');
const { sign } = require('../lib/jwt');
const { asyncRoute } = require('../middleware/error');
const { authenticate } = require('../middleware/auth');
const { slugify } = require('../utils/helpers');

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

const registerSchema = z.object({
  name: z.string().min(2, 'Name is too short'),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  shopName: z.string().min(2, 'Shop name is too short'),
  phone: z.string().optional(),
});

/** Shape sent to the client for the signed-in seller. */
function publicUser(user) {
  const shop = user.shop;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    avatar: user.avatar,
    role: user.role,
    shop: shop
      ? {
          id: shop.id,
          name: shop.name,
          slug: shop.slug,
          logo: shop.logo,
          verified: shop.verified,
          rating: shop.rating,
          ratingCount: shop.ratingCount,
          guaranteeMoney: shop.guaranteeMoney,
          balance: shop.balance,
          uploadLimit: shop.uploadLimit,
          uploadsUsed: shop.uploadsUsed,
          packageExpiresAt: shop.packageExpiresAt,
          package: shop.package
            ? { id: shop.package.id, name: shop.package.name, maxProfit: shop.package.maxProfit }
            : null,
        }
      : null,
  };
}

router.post(
  '/register',
  asyncRoute(async (req, res) => {
    const data = registerSchema.parse(req.body);

    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) return res.status(409).json({ message: 'That email is already registered' });

    const freePackage = await prisma.package.findFirst({ where: { isFree: true } });

    let slug = slugify(data.shopName);
    if (await prisma.shop.findUnique({ where: { slug } })) slug = `${slug}-${Date.now().toString(36)}`;

    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        password: await bcrypt.hash(data.password, 10),
        shop: {
          create: {
            name: data.shopName,
            slug,
            email: data.email,
            phone: data.phone,
            packageId: freePackage?.id,
            uploadLimit: freePackage?.uploadLimit ?? 200,
            packageExpiresAt: freePackage
              ? new Date(Date.now() + freePackage.durationDays * 86400000)
              : null,
          },
        },
      },
      include: { shop: { include: { package: true } } },
    });

    res.status(201).json({ token: sign({ sub: user.id }), user: publicUser(user) });
  })
);

router.post(
  '/login',
  asyncRoute(async (req, res) => {
    const { email, password } = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email },
      include: { shop: { include: { package: true } } },
    });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Email or password is incorrect' });
    }

    res.json({ token: sign({ sub: user.id }), user: publicUser(user) });
  })
);

router.get(
  '/me',
  authenticate,
  asyncRoute(async (req, res) => {
    res.json({ user: publicUser(req.user) });
  })
);

module.exports = router;
module.exports.publicUser = publicUser;
