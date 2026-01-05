import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema({
  sku: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  description: { type: String, default: '' },
  category: { type: String, default: '' },
  price: { type: Number, required: true, min: 0 },
  quantity: { type: Number, required: true, min: 0 },
  quantityRental: { type: Number, default: 0 },
  rentalPriceDaily: { type: Number, default: 0 },
  taxRate: { type: Number, default: 0 },
  minStock: { type: Number, default: 5 },
  isRentable: { type: Boolean, default: false },
  isReturnable: { type: Boolean, default: true }
}, { timestamps: true });

itemSchema.methods.isLowStock = function() {
  return this.quantity <= this.minStock;
};

export default mongoose.model('Item', itemSchema);
