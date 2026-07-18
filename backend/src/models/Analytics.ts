import mongoose, { Document, Schema } from 'mongoose';

export interface IAnalytics extends Document {
  clinicId: mongoose.Types.ObjectId;
  date: Date;
  totalPatientsSeen: number;
  averageWaitTime: number;
  patientsServed: number;
  emergencies: number;
}

const analyticsSchema = new Schema<IAnalytics>({
  clinicId: { type: Schema.Types.ObjectId, ref: 'Clinic', required: true },
  date: { type: Date, required: true },
  totalPatientsSeen: { type: Number, default: 0 },
  averageWaitTime: { type: Number, default: 0 },
  patientsServed: { type: Number, default: 0 },
  emergencies: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model<IAnalytics>('Analytics', analyticsSchema);
