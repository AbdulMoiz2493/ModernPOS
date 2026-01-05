import { Router } from 'express';
import ReturnRequest from '../models/ReturnRequest.js';
import Item from '../models/Item.js';
import Transaction from '../models/Transaction.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.post('/', authenticate, requireRole('ADMIN', 'MANAGER', 'CASHIER'), async (req, res) => {
  try {
    const { item_id, sale_id, reason, quantity = 1 } = req.body;
    
    if (!item_id || !reason) {
      return res.status(400).json({ message: 'Item ID and reason are required' });
    }

    const item = await Item.findById(item_id).catch(() => null);
    if (!item) return res.status(404).json({ message: 'Item not found. Please check the Item ID.' });

    const refundAmount = item.price * quantity;

    // Validate sale_id if provided (optional)
    let transactionId = null;
    if (sale_id) {
      const transaction = await Transaction.findById(sale_id).catch(() => null);
      if (transaction) {
        transactionId = transaction._id;
      }
    }

    const returnReq = await ReturnRequest.create({
      item: item._id,
      employee: req.user.id,
      transaction: transactionId,
      reason,
      quantityReturned: quantity,
      refundAmount,
      status: 'PENDING'
    });

    res.status(201).json({ id: returnReq._id, status: 'PENDING', refund_amount: refundAmount });
  } catch (err) {
    console.error('Return error:', err);
    res.status(500).json({ message: err.message || 'Server error' });
  }
});

router.post('/:id/approve', authenticate, requireRole('ADMIN', 'MANAGER'), async (req, res) => {
  try {
    const returnReq = await ReturnRequest.findById(req.params.id);
    if (!returnReq) return res.status(404).json({ message: 'Return request not found' });
    if (returnReq.status !== 'PENDING') return res.status(400).json({ message: 'Already processed' });

    returnReq.status = 'APPROVED';
    await returnReq.save();

    const item = await Item.findById(returnReq.item);
    item.quantity += returnReq.quantityReturned;
    await item.save();

    res.json({ id: returnReq._id, status: 'APPROVED' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/:id/reject', authenticate, requireRole('ADMIN', 'MANAGER'), async (req, res) => {
  try {
    const returnReq = await ReturnRequest.findById(req.params.id);
    if (!returnReq) return res.status(404).json({ message: 'Return request not found' });
    if (returnReq.status !== 'PENDING') return res.status(400).json({ message: 'Already processed' });

    returnReq.status = 'REJECTED';
    await returnReq.save();

    res.json({ id: returnReq._id, status: 'REJECTED' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/', authenticate, async (req, res) => {
  try {
    const returns = await ReturnRequest.find().populate('item').sort({ createdAt: -1 });
    res.json(returns.map(r => ({
      id: r._id,
      item_id: r.item?._id,
      item_name: r.item?.name || 'Unknown',
      sale_id: r.transaction,
      status: r.status,
      reason: r.reason,
      refund_amount: r.refundAmount,
      requested_at: r.createdAt,
      approved_at: r.status === 'APPROVED' ? r.updatedAt : null
    })));
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
