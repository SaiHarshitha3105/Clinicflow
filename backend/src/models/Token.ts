import mongoose, { Document, Schema } from 'mongoose';

export interface IToken extends Document {
  clinicId: mongoose.Types.ObjectId;
  tokenNumber: string;
  patientName?: string;
  phoneNumber?: string;
  status: 'WAITING' | 'CONSULTING' | 'COMPLETED' | 'MISSED' | 'CANCELLED';
  consultationNotes?: string;
  consultationStartTime?: Date;
  paymentStatus: 'PAID' | 'UNPAID';
  paymentMethod?: 'CASH' | 'CARD' | 'UPI';
  amount?: number;
  vitals?: {
    bp?: string;
    heartRate?: string;
    temp?: string;
    weight?: string;
  };
  labRequests?: string[];
  completedLabs?: string[];
  followUpNeeded?: boolean;
  followUpBooked?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const tokenSchema = new Schema<IToken>({
  clinicId: { type: Schema.Types.ObjectId, ref: 'Clinic', required: true },
  tokenNumber: { type: String, required: true },
  patientName: { type: String },
  phoneNumber: { type: String },
  status: { type: String, enum: ['WAITING', 'CONSULTING', 'COMPLETED', 'MISSED', 'CANCELLED'], default: 'WAITING' },
  consultationNotes: { type: String },
  consultationStartTime: { type: Date },
  paymentStatus: { type: String, enum: ['PAID', 'UNPAID'], default: 'UNPAID' },
  paymentMethod: { type: String, enum: ['CASH', 'CARD', 'UPI'] },
  amount: { type: Number },
  vitals: {
    bp: { type: String },
    heartRate: { type: String },
    temp: { type: String },
    weight: { type: String }
  },
  labRequests: [{ type: String }],
  completedLabs: [{ type: String }],
  followUpNeeded: { type: Boolean, default: false },
  followUpBooked: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model<IToken>('Token', tokenSchema);
