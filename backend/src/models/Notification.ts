import mongoose, { Document, Schema, Types } from 'mongoose';

export type NotificationSeverity = 'info' | 'reminder' | 'warning' | 'high_risk' | 'success';
export type NotificationType =
  | 'risk_increase'
  | 'risk_decrease'
  | 'attendance_warning'
  | 'missed_work'
  | 'intervention_assigned'
  | 'intervention_updated'
  | 'follow_up_due'
  | 'general';

export interface INotification extends Document {
  recipient: Types.ObjectId;
  recipientRole: string;
  student?: Types.ObjectId;
  type: NotificationType;
  severity: NotificationSeverity;
  title: string;
  message: string;
  actionLabel?: string;
  actionUrl?: string;
  isRead: boolean;
  readAt?: Date;
  groupKey?: string;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    recipient:     { type: Schema.Types.ObjectId, ref: 'User', required: true },
    recipientRole: { type: String, required: true },
    student:       { type: Schema.Types.ObjectId, ref: 'Student' },
    type:          {
      type: String,
      enum: ['risk_increase','risk_decrease','attendance_warning','missed_work','intervention_assigned','intervention_updated','follow_up_due','general'],
      required: true,
    },
    severity:     { type: String, enum: ['info','reminder','warning','high_risk','success'], default: 'info' },
    title:        { type: String, required: true },
    message:      { type: String, required: true },
    actionLabel:  { type: String },
    actionUrl:    { type: String },
    isRead:       { type: Boolean, default: false },
    readAt:       { type: Date },
    groupKey:     { type: String },
  },
  { timestamps: true }
);

NotificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });

export default mongoose.model<INotification>('Notification', NotificationSchema);
