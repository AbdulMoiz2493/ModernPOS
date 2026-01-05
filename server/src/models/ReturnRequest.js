import mongoose from 'mongoose';

const returnRequestSchema = new mongoose.Schema({
  item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  transaction: { type: mongoose.Schema.Types.ObjectId, ref: 'Transaction' },
  reason: { type: String },
  quantityReturned: { type: Number, required: true },
  refundAmount: { type: Number, required: true },
  status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'PENDING' },
  daysSincePurchase: { type: Number }
}, { timestamps: true });

returnRequestSchema.statics.RETURN_WINDOW_DAYS = 30;

export default mongoose.model('ReturnRequest', returnRequestSchema);
