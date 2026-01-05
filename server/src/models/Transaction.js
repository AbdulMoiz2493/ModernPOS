import mongoose from 'mongoose';

const transactionItemSchema = new mongoose.Schema({
  item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  quantity: { type: Number, required: true },
  unitPrice: { type: Number, required: true },
  lineTotal: { type: Number, required: true }
});

const transactionSchema = new mongoose.Schema({
  type: { type: String, enum: ['SALE', 'RENTAL', 'RETURN', 'REFUND'], required: true },
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  items: [transactionItemSchema],
  totalAmount: { type: Number, required: true },
  taxAmount: { type: Number, default: 0 },
  couponCode: { type: String },
  discountAmount: { type: Number, default: 0 },
  paymentMethod: { type: String, enum: ['CASH', 'CARD', 'CHEQUE'], default: 'CASH' }
}, { timestamps: true });

export default mongoose.model('Transaction', transactionSchema);
