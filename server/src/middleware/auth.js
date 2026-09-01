const prisma = require('../lib/prisma');
const { verify } = require('../lib/jwt');

/** Reads the bearer token / cookie and loads the seller + their shop. */
async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : req.cookies?.token;
    if (!token) return res.status(401).json({ message: 'Authentication required' });

    const payload = verify(token);
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      include: { shop: { include: { package: true } } },
    });
    if (!user) return res.status(401).json({ message: 'Account no longer exists' });

    req.user = user;
    req.shop = user.shop;
    next();
  } catch {
    return res.status(401).json({ message: 'Session expired, please sign in again' });
  }
}

/** Routes below this need an approved seller shop. */
function requireShop(req, res, next) {
  if (!req.shop) return res.status(403).json({ message: 'No seller shop attached to this account' });
  next();
}

module.exports = { authenticate, requireShop };
