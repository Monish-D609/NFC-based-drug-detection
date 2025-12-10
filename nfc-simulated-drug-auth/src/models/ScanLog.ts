import { Schema, model } from 'mongoose';

const scanLogSchema = new Schema({
  utid: {
    type: String,
    required: true,
  },
  scanTime: {
    type: Date,
    default: Date.now,
  },
  ip: {
    type: String,
    required: true,
  },
  location: {
    type: String,
    required: false,
  },
  result: {
    type: String,
    enum: ['GENUINE', 'FAKE', 'SUSPICIOUS'],
    required: true,
  },
});

const ScanLog = model('ScanLog', scanLogSchema);

export default ScanLog;