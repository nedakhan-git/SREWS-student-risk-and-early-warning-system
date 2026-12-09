import mongoose, { Document, Types } from 'mongoose';
export type NotificationSeverity = 'info' | 'reminder' | 'warning' | 'high_risk' | 'success';
export type NotificationType = 'risk_increase' | 'risk_decrease' | 'attendance_warning' | 'missed_work' | 'intervention_assigned' | 'intervention_updated' | 'follow_up_due' | 'general';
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
declare const _default: mongoose.Model<INotification, {}, {}, {}, mongoose.Document<unknown, {}, INotification, {}, {}> & INotification & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=Notification.d.ts.map