import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IAuditLog extends Document {
  user: Types.ObjectId;
  userEmail: string;
  userRole: string;
  action: string;
  resource: string;
  resourceId?: string;
  details?: Record<string, unknown>;
  ip?: string;
  userAgent?: string;
  createdAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    user:       { type: Schema.Types.ObjectId, ref: 'User', required: true },
    userEmail:  { type: String, required: true },
    userRole:   { type: String, required: true },
    action:     { type: String, required: true },   // e.g. 'create_intervention', 'predict_risk'
    resource:   { type: String, required: true },   // e.g. 'Intervention', 'RiskAssessment'
    resourceId: { type: String },
    details:    { type: Schema.Types.Mixed },
    ip:         { type: String },
    userAgent:  { type: String },
  },
  { timestamps: true }
);

AuditLogSchema.index({ user: 1, createdAt: -1 });
AuditLogSchema.index({ action: 1, resource: 1 });

export default mongoose.model<IAuditLog>('AuditLog', AuditLogSchema);
