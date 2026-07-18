import mongoose, { Document, Schema } from 'mongoose';

export interface IClinic extends Document {
  name: string;
  accessCode: string;
  address?: string;
  createdAt: Date;
  updatedAt: Date;
}

const clinicSchema = new Schema<IClinic>({
  name: { type: String, required: true },
  accessCode: { type: String, required: true, unique: true },
  address: { type: String }
}, { timestamps: true });

export default mongoose.model<IClinic>('Clinic', clinicSchema);
