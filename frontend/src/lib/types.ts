export type UserRole = 'student' | 'faculty' | 'admin';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export type RiskLevel = 'low' | 'moderate' | 'high' | 'critical';

export interface ContributingFactor {
  feature: string;
  label: string;
  shap_value: number;
  direction: 'increases_risk' | 'decreases_risk';
  magnitude: 'high' | 'medium' | 'low';
  explanation: string;
}

export interface StudentFeatures {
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

export interface RiskAssessment {
  _id: string;
  student: string;
  features: StudentFeatures;
  riskScore: number;
  riskProbability: number;
  riskLevel: RiskLevel;
  riskLabel: string;
  contributingFactors: ContributingFactor[];
  modelName: string;
  modelVersion: string;
  triggeredBy?: {
    _id: string;
    name: string;
    email: string;
  };
  createdAt: string;
}

export interface Student {
  _id: string;
  userId: string | User;
  studentId: string;
  name: string;
  email: string;
  department: string;
  program: string;
  semester: number;
  enrollmentYear: number;
  phone?: string;
  avatar?: string;
  assignedFaculty?: {
    _id: string;
    name: string;
    email: string;
  };
  isActive: boolean;
  latestRisk?: {
    riskScore: number;
    riskLevel: RiskLevel;
    createdAt: string;
  };
}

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

export interface Intervention {
  _id: string;
  student: Student | { _id: string; name: string; studentId: string; department?: string; email?: string };
  assignedBy: User | { _id: string; name: string; email: string };
  type: InterventionType;
  title: string;
  description: string;
  status: InterventionStatus;
  startDate: string;
  followUpDate?: string;
  completedDate?: string;
  riskLevelAtCreation: string;
  outcome?: 'improved' | 'no_change' | 'worsened' | 'pending';
  outcomeNotes?: string;
  riskAfter?: number;
  createdAt: string;
}

export type NotificationSeverity = 'info' | 'reminder' | 'warning' | 'high_risk' | 'success';

export interface Notification {
  _id: string;
  recipient: string;
  recipientRole: string;
  student?: {
    _id: string;
    name: string;
    studentId: string;
  };
  type: string;
  severity: NotificationSeverity;
  title: string;
  message: string;
  actionLabel?: string;
  actionUrl?: string;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}

export interface AuditLog {
  _id: string;
  user: {
    _id: string;
    name: string;
    email: string;
    role: string;
  };
  userEmail: string;
  userRole: string;
  action: string;
  resource: string;
  resourceId?: string;
  details?: Record<string, unknown>;
  ip?: string;
  createdAt: string;
}
