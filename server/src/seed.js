import Employee from './models/Employee.js';
import Item from './models/Item.js';

export async function seedAdmin() {
  const exists = await Employee.findOne({ email: 'admin@example.com' });
  if (!exists) {
    const passwordHash = await Employee.hashPassword('AdminPass123!');
    await Employee.create({
      email: 'admin@example.com',
      name: 'System Administrator',
      passwordHash,
      role: 'ADMIN'
    });
    console.log('Admin user seeded');
  }
}

export async function seedSampleItem() {
  const count = await Item.countDocuments();
  if (count === 0) {
    await Item.create({
      sku: 'SKU-001',
      name: 'Starter Coffee Beans',
      description: 'Medium roast, 1kg bag',
      price: 19.99,
      quantity: 50
    });
    console.log('Sample item seeded');
  }
}
