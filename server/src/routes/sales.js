import { Router } from 'express';
import Transaction from '../models/Transaction.js';
import Item from '../models/Item.js';
import Coupon from '../models/Coupon.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.post('/', authenticate, requireRole('ADMIN', 'MANAGER', 'CASHIER'), async (req, res) => {
  try {
    const { items, coupon_code, payment_method = 'CASH' } = req.body;
    if (!items?.length) return res.status(400).json({ message: 'No items provided' });

    let subtotal = 0, taxTotal = 0, discount = 0;
    const transactionItems = [];

    for (const { item_id, quantity = 1 } of items) {
      const item = await Item.findById(item_id);
      if (!item) return res.status(404).json({ message: `Item ${item_id} not found` });
      if (quantity > item.quantity) return res.status(400).json({ message: `Insufficient stock for ${item.sku}` });

      const lineTotal = item.price * quantity;
      const itemTax = lineTotal * item.taxRate;
      subtotal += lineTotal;
      taxTotal += itemTax;

      transactionItems.push({ item: item._id, quantity, unitPrice: item.price, lineTotal, itemRef: item });
    }

    if (coupon_code) {
      const coupon = await Coupon.findOne({ code: coupon_code.toUpperCase() });
      if (!coupon?.isValid()) return res.status(400).json({ message: 'Invalid or expired coupon' });
      discount = coupon.calculateDiscount(subtotal);
      coupon.currentUses += 1;
      await coupon.save();
    }

    const total = subtotal + taxTotal - discount;

    const transaction = await Transaction.create({
      type: 'SALE',
      employee: req.user.id,
      items: transactionItems.map(({ item, quantity, unitPrice, lineTotal }) => ({ item, quantity, unitPrice, lineTotal })),
      totalAmount: total,
      taxAmount: taxTotal,
      couponCode: coupon_code,
      discountAmount: discount,
      paymentMethod: payment_method
    });

    for (const { itemRef, quantity } of transactionItems) {
      itemRef.quantity -= quantity;
      await itemRef.save();
    }

    res.status(201).json({ id: transaction._id, type: 'SALE', subtotal, tax: taxTotal, discount, total, payment_method });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/', authenticate, async (req, res) => {
  try {
    const sales = await Transaction.find({ type: 'SALE' }).sort({ createdAt: -1 });
    res.json(sales.map(s => ({
      id: s._id,
      total: s.totalAmount,
      tax: s.taxAmount,
      discount: s.discountAmount,
      created_at: s.createdAt,
      items: s.items.length
    })));
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const sale = await Transaction.findById(req.params.id).populate('items.item');
    if (!sale || sale.type !== 'SALE') return res.status(404).json({ message: 'Not found' });
    res.json({
      id: sale._id,
      total: sale.totalAmount,
      tax: sale.taxAmount,
      discount: sale.discountAmount,
      items: sale.items.map(si => ({
        item_id: si.item._id,
        item_name: si.item.name,
        quantity: si.quantity,
        unit_price: si.unitPrice,
        line_total: si.lineTotal
      })),
      created_at: sale.createdAt
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
