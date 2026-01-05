import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const employeeSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String, required: true },
  name: { type: String, required: true },
  role: { type: String, enum: ['ADMIN', 'MANAGER', 'CASHIER'], default: 'CASHIER' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

employeeSchema.methods.comparePassword = async function(password) {
  return bcrypt.compare(password, this.passwordHash);
};

employeeSchema.statics.hashPassword = async function(password) {
  return bcrypt.hash(password, 10);
};

export default mongoose.model('Employee', employeeSchema);
