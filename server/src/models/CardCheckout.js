import mongoose from 'mongoose';

// The built-in unique _id serializes provider prebooks for one checkout.
const schema = new mongoose.Schema({
  _id: String,
  lease: { type: String, required: true },
}, { timestamps: true });

export const CardCheckout = mongoose.model('CardCheckout', schema);
