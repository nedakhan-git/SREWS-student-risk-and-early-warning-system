import { IStudentFeatures } from '../models/RiskAssessment';
interface MemoryUser {
    _id: string;
    name: string;
    email: string;
    passwordHash: string;
    role: 'student' | 'faculty' | 'admin';
    isActive: boolean;
    lastLogin?: Date;
    avatar?: string;
    createdAt: Date;
    updatedAt: Date;
}
interface MemoryStudent {
    _id: string;
    userId: string;
    studentId: string;
    name: string;
    email: string;
    department: string;
    program: string;
    semester: number;
    enrollmentYear: number;
    phone?: string;
    avatar?: string;
    assignedFaculty?: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
interface MemoryRiskAssessment {
    _id: string;
    student: string;
    features: IStudentFeatures;
    riskScore: number;
    riskProbability: number;
    riskLevel: 'low' | 'moderate' | 'high' | 'critical';
    riskLabel: string;
    contributingFactors: any[];
    modelName: string;
    modelVersion: string;
    triggeredBy: string;
    notes?: string;
    createdAt: Date;
}
interface MemoryIntervention {
    _id: string;
    student: string;
    assignedBy: string;
    type: string;
    title: string;
    description: string;
    status: 'planned' | 'active' | 'completed' | 'cancelled';
    startDate: Date;
    followUpDate?: Date;
    completedDate?: Date;
    riskLevelAtCreation: string;
    outcome?: string;
    outcomeNotes?: string;
    createdAt: Date;
    updatedAt: Date;
}
interface MemoryNotification {
    _id: string;
    recipient: string;
    recipientRole: string;
    student?: string;
    type: string;
    severity: 'info' | 'reminder' | 'warning' | 'high_risk' | 'success';
    title: string;
    message: string;
    actionLabel?: string;
    actionUrl?: string;
    isRead: boolean;
    readAt?: Date;
    groupKey?: string;
    createdAt: Date;
}
interface MemoryAuditLog {
    _id: string;
    user: string;
    userEmail: string;
    userRole: string;
    action: string;
    resource: string;
    resourceId?: string;
    details?: Record<string, unknown>;
    ip?: string;
    createdAt: Date;
}
declare class MemoryStore {
    users: MemoryUser[];
    students: MemoryStudent[];
    riskAssessments: MemoryRiskAssessment[];
    interventions: MemoryIntervention[];
    notifications: MemoryNotification[];
    auditLogs: MemoryAuditLog[];
    private isSeeded;
    private seedPromise;
    constructor();
    seed(): Promise<void>;
}
export declare const memoryStore: MemoryStore;
export {};
//# sourceMappingURL=memoryStore.d.ts.map