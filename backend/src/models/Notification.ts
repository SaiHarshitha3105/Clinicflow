import mongoose, { Document, Schema } from 'mongoose';

export interface INotification extends Document {
  clinicId: mongoose.Types.ObjectId;
  title: string;
  message: string;
  type: 'INFO' | 'WARNING' | 'EMERGENCY';
  createdAt: Date;
}

const notificationSchema = new Schema<INotification>({
  clinicId: { type: Schema.Types.ObjectId, ref: 'Clinic', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['INFO', 'WARNING', 'EMERGENCY'], default: 'INFO' }
}, { timestamps: true });

export default mongoose.model<INotification>('Notification', notificationSchema);
