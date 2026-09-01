const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const { ZodError } = require('zod');

const { authenticate, requireShop } = require('./middleware/auth');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(',') || true, credentials: true }));
app.use(express.json({ limit: '5mb' }));
app.use(cookieParser());
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

app.use('/api/auth', require('./routes/auth.routes'));

// Everything below needs a signed-in seller with a shop.
const seller = [authenticate, requireShop];
app.use('/api/dashboard', seller, require('./routes/dashboard.routes'));
app.use('/api/products', seller, require('./routes/product.routes'));
app.use('/api/storehouse', seller, require('./routes/storehouse.routes'));
app.use('/api/orders', seller, require('./routes/order.routes'));
app.use('/api/packages', seller, require('./routes/package.routes'));
app.use('/api/shop', seller, require('./routes/shop.routes'));
app.use('/api/finance', seller, require('./routes/finance.routes'));
app.use('/api/support', seller, require('./routes/support.routes'));

app.use(notFound);

// Turn Zod validation failures into readable 422s before the generic handler.
app.use((err, req, res, next) => {
  if (err instanceof ZodError) {
    return res.status(422).json({
      message: err.issues[0]?.message || 'Please check the values you entered',
      details: err.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
    });
  }
  next(err);
});
app.use(errorHandler);

module.exports = app;
