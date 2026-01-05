import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true },
  description: { type: String },
  discountType: { type: String, enum: ['PERCENTAGE', 'FIXED'], required: true },
  discountValue: { type: Number, required: true },
  maxUses: { type: Number },
  currentUses: { type: Number, default: 0 },
  validFrom: { type: Date, required: true },
  validTo: { type: Date, required: true },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

couponSchema.methods.isValid = function() {
  const now = new Date();
  if (!this.isActive) return false;
  if (now < this.validFrom || now > this.validTo) return false;
  if (this.maxUses && this.currentUses >= this.maxUses) return false;
  return true;
};

couponSchema.methods.calculateDiscount = function(amount) {
  if (this.discountType === 'PERCENTAGE') {
    return amount * (this.discountValue / 100);
  }
  return Math.min(this.discountValue, amount);
};

export default mongoose.model('Coupon', couponSchema);
