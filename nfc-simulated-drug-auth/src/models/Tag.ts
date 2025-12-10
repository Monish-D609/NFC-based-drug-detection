import mongoose from 'mongoose';

const tagSchema = new mongoose.Schema({
  utid: {
    type: String,
    required: true,
    unique: true,
  },
  batchId: {
    type: String,
    required: true,
  },
  expiry: {
    type: Date,
    required: true,
  },
  publicKey: {
    type: String,
    required: true,
  },
  privateKey: {
    type: String,
    required: true,
  },
  tamperHash: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Tag = mongoose.model('Tag', tagSchema);

export default Tag;