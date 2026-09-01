const router = require('express').Router();
const { z } = require('zod');
const prisma = require('../lib/prisma');
const { asyncRoute } = require('../middleware/error');
const { paginate, meta } = require('../utils/helpers');

/** Small helper so every list endpoint below reads the same way. */
function listRoute(model, options = {}) {
  return asyncRoute(async (req, res) => {
    const { page, perPage, skip, take } = paginate(req.query, options.perPage || 15);
    const where = { shopId: req.shop.id, ...(options.where ? options.where(req) : {}) };

    const [data, total] = await Promise.all([
      prisma[model].findMany({
        where,
        orderBy: options.orderBy || { createdAt: 'desc' },
        skip,
        take,
        ...(options.include ? { include: options.include } : {}),
      }),
      prisma[model].count({ where }),
    ]);

    res.json({ data, meta: meta(total, page, perPage) });
  });
}

/** Received Refund Request */
router.get('/refunds', listRoute('refundRequest', {
  include: { order: { select: { code: true, customerName: true, total: true } } },
}));

router.patch(
  '/refunds/:id',
  asyncRoute(async (req, res) => {
    const { status, sellerNote } = z
      .object({ status: z.enum(['APPROVED', 'REJECTED']), sellerNote: z.string().optional() })
      .parse(req.body);

    const refund = await prisma.refundRequest.findFirst({
      where: { id: req.params.id, shopId: req.shop.id },
    });
    if (!refund) return res.status(404).json({ message: 'Refund request not found' });
    if (refund.status !== 'PENDING') {
      return res.status(422).json({ message: 'This request has already been answered' });
    }

    const data = await prisma.refundRequest.update({
      where: { id: refund.id },
      data: { status, sellerNote },
    });
    res.json({ data });
  })
);

/** Product Queries */
router.get('/queries', listRoute('productQuery', {
  include: { product: { select: { id: true, name: true, thumbnail: true } } },
}));

router.post(
  '/queries/:id/answer',
  asyncRoute(async (req, res) => {
    const { answer } = z.object({ answer: z.string().min(1, 'Write an answer first') }).parse(req.body);
    const query = await prisma.productQuery.findFirst({
      where: { id: req.params.id, shopId: req.shop.id },
    });
    if (!query) return res.status(404).json({ message: 'Query not found' });

    const data = await prisma.productQuery.update({ where: { id: query.id }, data: { answer } });
    res.json({ data });
  })
);

/** Support Ticket */
router.get('/tickets', listRoute('supportTicket', { include: { replies: true } }));

router.post(
  '/tickets',
  asyncRoute(async (req, res) => {
    const body = z
      .object({ subject: z.string().min(3, 'Subject is too short'), details: z.string().optional() })
      .parse(req.body);

    const data = await prisma.supportTicket.create({
      data: {
        shopId: req.shop.id,
        code: `TKT-${Date.now().toString(36).toUpperCase()}`,
        subject: body.subject,
        details: body.details,
      },
    });
    res.status(201).json({ data });
  })
);

router.post(
  '/tickets/:id/replies',
  asyncRoute(async (req, res) => {
    const { body } = z.object({ body: z.string().min(1, 'Reply cannot be empty') }).parse(req.body);
    const ticket = await prisma.supportTicket.findFirst({
      where: { id: req.params.id, shopId: req.shop.id },
    });
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });

    const data = await prisma.ticketReply.create({
      data: { ticketId: ticket.id, sender: 'SELLER', body },
    });
    res.status(201).json({ data });
  })
);

/** Conversations */
router.get('/conversations', listRoute('conversation', { orderBy: { updatedAt: 'desc' } }));

router.get(
  '/conversations/:id',
  asyncRoute(async (req, res) => {
    const conversation = await prisma.conversation.findFirst({
      where: { id: req.params.id, shopId: req.shop.id },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });
    if (!conversation) return res.status(404).json({ message: 'Conversation not found' });

    await prisma.conversation.update({ where: { id: conversation.id }, data: { unread: 0 } });
    res.json({ data: conversation });
  })
);

router.post(
  '/conversations/:id/messages',
  asyncRoute(async (req, res) => {
    const { body } = z.object({ body: z.string().min(1, 'Message cannot be empty') }).parse(req.body);
    const conversation = await prisma.conversation.findFirst({
      where: { id: req.params.id, shopId: req.shop.id },
    });
    if (!conversation) return res.status(404).json({ message: 'Conversation not found' });

    const [message] = await prisma.$transaction([
      prisma.message.create({ data: { conversationId: conversation.id, sender: 'SELLER', body } }),
      prisma.conversation.update({ where: { id: conversation.id }, data: { lastMessage: body } }),
    ]);
    res.status(201).json({ data: message });
  })
);

/** Uploaded Files */
router.get('/files', listRoute('uploadedFile'));

module.exports = router;
