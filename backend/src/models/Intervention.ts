import mongoose, { Document, Schema, Types } from 'mongoose';

export type InterventionType =
  | 'tutoring'
  | 'counselling'
  | 'mentoring'
  | 'study_plan'
  | 'attendance_monitoring'
  | 'parent_meeting'
  | 'academic_warning'
  | 'other';

export type InterventionStatus = 'planned' | 'active' | 'completed' | 'cancelled';

export interface IIntervention extends Document {
  student: Types.ObjectId;
  assignedBy: Types.ObjectId;
  type: InterventionType;
  title: string;
  description: string;
  status: InterventionStatus;
  startDate: Date;
  followUpDate?: Date;
  completedDate?: Date;
  riskAssessmentRef?: Types.ObjectId;
  riskLevelAtCreation: string;
  outcome?: string;
  outcomeNotes?: string;
  riskAfter?: number;
  createdAt: Date;
  updatedAt: Date;
}

const InterventionSchema = new Schema<IIntervention>(
  {
    student:       { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    assignedBy:    { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type:          {
      type: String,
      enum: ['tutoring','counselling','mentoring','study_plan','attendance_monitoring','parent_meeting','academic_warning','other'],
      required: true,
    },
    title:         { type: String, required: true },
    description:   { type: String, required: true },
    status:        { type: String, enum: ['planned','active','completed','cancelled'], default: 'planned' },
    startDate:     { type: Date, required: true },
    followUpDate:  { type: Date },
    completedDate: { type: Date },
    riskAssessmentRef:     { type: Schema.Types.ObjectId, ref: 'RiskAssessment' },
    riskLevelAtCreation:   { type: String, default: 'unknown' },
    outcome:       { type: String, enum: ['improved', 'no_change', 'worsened', 'pending'], default: 'pending' },
    outcomeNotes:  { type: String },
    riskAfter:     { type: Number },
  },
  { timestamps: true }
);

InterventionSchema.index({ student: 1, status: 1 });

export default mongoose.model<IIntervention>('Intervention', InterventionSchema);
