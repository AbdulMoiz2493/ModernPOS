import { Router } from 'express';
import Coupon from '../models/Coupon.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.json(coupons.map(c => ({
      id: c._id,
      code: c.code,
      description: c.description,
      discount_type: c.discountType,
      discount_value: c.discountValue,
      max_uses: c.maxUses,
      current_uses: c.currentUses,
      valid_from: c.validFrom,
      valid_to: c.validTo,
      is_active: c.isActive
    })));
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', authenticate, requireRole('ADMIN', 'MANAGER'), async (req, res) => {
  try {
    const { code, description, discount_type, discount_value, max_uses, valid_from, valid_to } = req.body;
    if (!code || !discount_type || !discount_value || !valid_from || !valid_to) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const coupon = await Coupon.create({
      code: code.toUpperCase(),
      description,
      discountType: discount_type,
      discountValue: discount_value,
      maxUses: max_uses,
      validFrom: new Date(valid_from),
      validTo: new Date(valid_to)
    });

    res.status(201).json({ id: coupon._id, code: coupon.code });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: 'Coupon code already exists' });
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id', authenticate, requireRole('ADMIN', 'MANAGER'), async (req, res) => {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
