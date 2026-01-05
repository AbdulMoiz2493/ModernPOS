import mongoose from 'mongoose';

const rentalSchema = new mongoose.Schema({
  item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  customerName: { type: String, required: true },
  customerPhone: { type: String, required: true },
  rentalStart: { type: Date, default: Date.now },
  rentalEnd: { type: Date, required: true },
  returnDate: { type: Date },
  status: { type: String, enum: ['ACTIVE', 'RETURNED', 'OVERDUE'], default: 'ACTIVE' },
  dailyRate: { type: Number, required: true },
  lateFees: { type: Number, default: 0 }
}, { timestamps: true });

rentalSchema.methods.calculateLateFees = function() {
  if (this.returnDate && this.returnDate > this.rentalEnd) {
    const daysLate = Math.ceil((this.returnDate - this.rentalEnd) / (1000 * 60 * 60 * 24));
    this.lateFees = daysLate * (this.dailyRate * 0.1);
  }
  return this.lateFees;
};

export default mongoose.model('Rental', rentalSchema);
