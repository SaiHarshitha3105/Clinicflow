import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  role: 'RECEPTIONIST' | 'DOCTOR' | 'OWNER' | 'SUPERADMIN';
  clinicId?: mongoose.Types.ObjectId;
}

const userSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['RECEPTIONIST', 'DOCTOR', 'OWNER', 'SUPERADMIN'], required: true },
  clinicId: { type: Schema.Types.ObjectId, ref: 'Clinic' }
}, { timestamps: true });

export default mongoose.model<IUser>('User', userSchema);
