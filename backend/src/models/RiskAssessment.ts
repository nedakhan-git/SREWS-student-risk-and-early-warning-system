import mongoose, { Document, Schema, Types } from 'mongoose';

export type RiskLevel = 'low' | 'moderate' | 'high' | 'critical';

export interface ContributingFactor {
  feature: string;
  label: string;
  shap_value: number;
  direction: 'increases_risk' | 'decreases_risk';
  magnitude: 'high' | 'medium' | 'low';
  explanation: string;
}

export interface IStudentFeatures {
  gpa: number;
  internal_marks: number;
  assessment_avg: number;
  failed_subjects: number;
  performance_trend: number;
  attendance_pct: number;
  consecutive_absences: number;
  attendance_trend: number;
  missing_assignments: number;
  late_submissions: number;
  incomplete_assignments: number;
  lms_logins_per_week: number;
  participation_score: number;
  prior_failures: number;
  has_backlogs: number;
  prior_risk_flag: number;
  past_interventions: number;
  intervention_success_rate: number;
}

export interface IRiskAssessment extends Document {
  student: Types.ObjectId;
  features: IStudentFeatures;
  riskScore: number;
  riskProbability: number;
  riskLevel: RiskLevel;
  riskLabel: string;
  contributingFactors: ContributingFactor[];
  modelName: string;
  modelVersion: string;
  triggeredBy: Types.ObjectId;
  notes?: string;
  createdAt: Date;
}

const RiskAssessmentSchema = new Schema<IRiskAssessment>(
  {
    student:     { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    features:    { type: Schema.Types.Mixed, required: true },
    riskScore:       { type: Number, required: true, min: 0, max: 100 },
    riskProbability: { type: Number, required: true, min: 0, max: 1 },
    riskLevel:   { type: String, enum: ['low', 'moderate', 'high', 'critical'], required: true },
    riskLabel:   { type: String, required: true },
    contributingFactors: [Schema.Types.Mixed],
    modelName:   { type: String, default: 'XGBoost' },
    modelVersion:{ type: String, default: '1.0' },
    triggeredBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    notes:       { type: String },
  },
  { timestamps: true }
);

RiskAssessmentSchema.index({ student: 1, createdAt: -1 });

export default mongoose.model<IRiskAssessment>('RiskAssessment', RiskAssessmentSchema);
