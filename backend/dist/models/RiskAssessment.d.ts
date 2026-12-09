import mongoose, { Document, Types } from 'mongoose';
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
declare const _default: mongoose.Model<IRiskAssessment, {}, {}, {}, mongoose.Document<unknown, {}, IRiskAssessment, {}, {}> & IRiskAssessment & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=RiskAssessment.d.ts.map