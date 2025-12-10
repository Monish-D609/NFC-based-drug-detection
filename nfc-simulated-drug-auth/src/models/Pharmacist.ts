import mongoose, { Schema, Document } from 'mongoose';

export interface IPharmacist extends Document {
  pharmacistId: string;
  name: string;
  phone: string;
  status: 'active' | 'blocked';
  createdAt: Date;
}

const PharmacistSchema: Schema = new Schema({
  pharmacistId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  phone: { type: String, required: true },
  status: { type: String, enum: ['active', 'blocked'], default: 'active' },
  createdAt: { type: Date, default: Date.now }
});

const Pharmacist = mongoose.model<IPharmacist>('Pharmacist', PharmacistSchema);

export default Pharmacist;
