import mongoose, { Schema, Document } from 'mongoose';

interface IChallenge extends Document {
  utid: string;
  challenge: string;
  timestamp: Date;
}

const ChallengeSchema: Schema = new Schema({
  utid: { type: String, required: true, unique: true },
  challenge: { type: String, required: true },
  timestamp: { type: Date, default: Date.now, expires: '60s' } // Challenge expires after 60 seconds
});

const Challenge = mongoose.model<IChallenge>('Challenge', ChallengeSchema);

export default Challenge;