import mongoose, { Document, Schema } from 'mongoose';

export interface IDoctor extends Document {
  clinicId: mongoose.Types.ObjectId;
  doctorId: string;
  name: string;
  status: 'AVAILABLE' | 'CONSULTING' | 'DELAYED' | 'EMERGENCY' | 'NOT_AVAILABLE' | 'CLOSED';
  specialty?: string;
}

const doctorSchema = new Schema<IDoctor>({
  clinicId: { type: Schema.Types.ObjectId, ref: 'Clinic', required: true },
  doctorId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  specialty: { type: String },
  status: { type: String, enum: ['AVAILABLE', 'CONSULTING', 'DELAYED', 'EMERGENCY', 'NOT_AVAILABLE', 'CLOSED'], default: 'AVAILABLE' }
}, { timestamps: true });

export default mongoose.model<IDoctor>('Doctor', doctorSchema);
