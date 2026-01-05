import { Router } from 'express';
import Rental from '../models/Rental.js';
import Item from '../models/Item.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.post('/', authenticate, requireRole('ADMIN', 'MANAGER', 'CASHIER'), async (req, res) => {
  try {
    const { item_id, customer_name, customer_phone, due_date, rental_days = 7 } = req.body;
    
    if (!item_id || !customer_name || !customer_phone) {
      return res.status(400).json({ message: 'Item, customer name, and phone are required' });
    }

    const item = await Item.findById(item_id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (item.quantity <= 0) return res.status(400).json({ message: 'No units available' });

    const rentalStart = new Date();
    const rentalEnd = due_date ? new Date(due_date) : new Date(Date.now() + rental_days * 24 * 60 * 60 * 1000);

    const rental = await Rental.create({
      item: item._id,
      employee: req.user.id,
      customerName: customer_name,
      customerPhone: customer_phone,
      rentalStart,
      rentalEnd,
      dailyRate: item.rentalPriceDaily || (item.price * 0.1), // 10% of price per day if no rental price set
      status: 'ACTIVE'
    });

    // Decrease available quantity
    item.quantity -= 1;
    await item.save();

    res.status(201).json({
      id: rental._id,
      item_id,
      rental_start: rentalStart,
      rental_end: rentalEnd,
      daily_rate: rental.dailyRate,
      status: 'ACTIVE'
    });
  } catch (err) {
    console.error('Rental error:', err);
    res.status(500).json({ message: err.message || 'Server error' });
  }
});

router.post('/:id/return', authenticate, requireRole('ADMIN', 'MANAGER', 'CASHIER'), async (req, res) => {
  try {
    const rental = await Rental.findById(req.params.id);
    if (!rental) return res.status(404).json({ message: 'Rental not found' });
    if (rental.status !== 'ACTIVE') return res.status(400).json({ message: 'Rental already closed' });

    rental.returnDate = new Date();
    const lateFees = rental.calculateLateFees();
    rental.status = lateFees > 0 ? 'OVERDUE' : 'RETURNED';
    await rental.save();

    // Return item to inventory
    const item = await Item.findById(rental.item);
    if (item) {
      item.quantity += 1;
      await item.save();
    }

    res.json({ id: rental._id, status: rental.status, late_fees: lateFees, return_date: rental.returnDate });
  } catch (err) {
    console.error('Return rental error:', err);
    res.status(500).json({ message: err.message || 'Server error' });
  }
});

router.get('/', authenticate, async (req, res) => {
  try {
    const rentals = await Rental.find({ status: 'ACTIVE' }).populate('item');
    res.json(rentals.map(r => ({
      id: r._id,
      item_name: r.item?.name || 'Unknown',
      customer_name: r.customerName,
      customer_phone: r.customerPhone,
      rental_start: r.rentalStart,
      rental_end: r.rentalEnd,
      due_date: r.rentalEnd,
      daily_rate: r.dailyRate,
      late_fee: r.lateFees,
      status: r.status,
      returned_date: r.returnDate
    })));
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
