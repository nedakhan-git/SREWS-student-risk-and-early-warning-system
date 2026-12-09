import mongoose, { Document, Types } from 'mongoose';
export type InterventionType = 'tutoring' | 'counselling' | 'mentoring' | 'study_plan' | 'attendance_monitoring' | 'parent_meeting' | 'academic_warning' | 'other';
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
declare const _default: mongoose.Model<IIntervention, {}, {}, {}, mongoose.Document<unknown, {}, IIntervention, {}, {}> & IIntervention & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=Intervention.d.ts.map