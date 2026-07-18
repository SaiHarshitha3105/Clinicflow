import mongoose, { Document, Schema } from 'mongoose';

export interface IEmergencyEvent extends Document {
  clinicId: mongoose.Types.ObjectId;
  active: boolean;
  eventType: 'CARDIAC_ARREST' | 'TRAUMA' | 'SEVERE_BLEEDING' | 'OTHER';
  location: string;
  estimatedDelay: number;
  startedAt: Date;
  endedAt?: Date;
}

const emergencyEventSchema = new Schema<IEmergencyEvent>({
  clinicId: { type: Schema.Types.ObjectId, ref: 'Clinic', required: true },
  active: { type: Boolean, default: true },
  eventType: { type: String, enum: ['CARDIAC_ARREST', 'TRAUMA', 'SEVERE_BLEEDING', 'OTHER'], required: true },
  location: { type: String, required: true },
  estimatedDelay: { type: Number, required: true }, // in minutes
  startedAt: { type: Date, default: Date.now },
  endedAt: { type: Date }
}, { timestamps: true });

export default mongoose.model<IEmergencyEvent>('EmergencyEvent', emergencyEventSchema);
