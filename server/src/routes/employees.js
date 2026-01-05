import { Router } from 'express';
import Employee from '../models/Employee.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, requireRole('ADMIN', 'MANAGER'), async (req, res) => {
  try {
    const employees = await Employee.find().select('-passwordHash').sort({ createdAt: -1 });
    res.json(employees.map(e => ({
      id: e._id,
      email: e.email,
      name: e.name,
      role: e.role,
      is_active: e.isActive,
      created_at: e.createdAt
    })));
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', authenticate, requireRole('ADMIN'), async (req, res) => {
  try {
    const { email, name, password, role = 'CASHIER' } = req.body;
    if (!email || !name || !password) {
      return res.status(400).json({ message: 'Email, name, and password required' });
    }

    const exists = await Employee.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(400).json({ message: 'Email already exists' });

    const passwordHash = await Employee.hashPassword(password);
    const employee = await Employee.create({ email, name, passwordHash, role });

    res.status(201).json({ id: employee._id, email: employee.email, name: employee.name, role: employee.role });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:id', authenticate, requireRole('ADMIN'), async (req, res) => {
  try {
    const { name, role, is_active, password } = req.body;
    const update = {};
    if (name) update.name = name;
    if (role) update.role = role;
    if (typeof is_active === 'boolean') update.isActive = is_active;
    if (password) update.passwordHash = await Employee.hashPassword(password);

    const employee = await Employee.findByIdAndUpdate(req.params.id, update, { new: true }).select('-passwordHash');
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    res.json({ id: employee._id, email: employee.email, name: employee.name, role: employee.role, is_active: employee.isActive });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id', authenticate, requireRole('ADMIN'), async (req, res) => {
  try {
    await Employee.findByIdAndDelete(req.params.id);
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
