import { Router } from 'express';
import Item from '../models/Item.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const items = await Item.find().sort({ createdAt: -1 });
    res.json(items.map(i => ({
      id: i._id,
      sku: i.sku,
      name: i.name,
      description: i.description,
      category: i.category,
      price: i.price,
      quantity: i.quantity,
      quantityRental: i.quantityRental,
      rentalPriceDaily: i.rentalPriceDaily,
      isRentable: i.isRentable,
      isReturnable: i.isReturnable
    })));
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json({ id: item._id, ...item.toObject() });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', authenticate, requireRole('ADMIN', 'MANAGER'), async (req, res) => {
  try {
    const { sku, name, description, price, quantity, category, isRentable, rentalPriceDaily, quantityRental } = req.body;
    if (!sku) return res.status(400).json({ message: 'SKU required' });

    const exists = await Item.findOne({ sku });
    if (exists) return res.status(400).json({ message: 'SKU already exists' });

    const item = await Item.create({ sku, name, description, price, quantity, category, isRentable, rentalPriceDaily, quantityRental });
    res.status(201).json({ id: item._id, ...item.toObject() });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:id', authenticate, requireRole('ADMIN', 'MANAGER'), async (req, res) => {
  try {
    const item = await Item.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json({ id: item._id, ...item.toObject() });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id', authenticate, requireRole('ADMIN', 'MANAGER'), async (req, res) => {
  try {
    await Item.findByIdAndDelete(req.params.id);
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
