import bcrypt from 'bcryptjs';
import { IStudentFeatures } from '../models/RiskAssessment';
import { evaluateRiskInEngine } from '../services/ml.fallback';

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

class MemoryStore {
  users: MemoryUser[] = [];
  students: MemoryStudent[] = [];
  riskAssessments: MemoryRiskAssessment[] = [];
  interventions: MemoryIntervention[] = [];
  notifications: MemoryNotification[] = [];
  auditLogs: MemoryAuditLog[] = [];

  private isSeeded = false;
  private seedPromise: Promise<void> | null = null;

  constructor() {
    this.seedPromise = this.seed();
  }

  async seed() {
    if (this.isSeeded) {
      await this.seedPromise;
      return;
    }
    this.isSeeded = true;

    console.log('🌱 Initializing MemoryStore with demo dataset...');

    const salt = await bcrypt.genSalt(10);
    const adminPass = await bcrypt.hash('neda123', salt);
    const facultyPass = await bcrypt.hash('Faculty@123', salt);
    const studentPasswordHash = (firstName: string) =>
      bcrypt.hash(`${firstName.toLowerCase()}123`, salt);

    // 1. Admin
    const admin: MemoryUser = {
      _id: 'user_admin_1',
      name: 'Neda Khan',
      email: 'nedakhannn@gmail.com',
      passwordHash: adminPass,
      role: 'admin',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.push(admin);

    // 2. Faculty
    const faculty: MemoryUser = {
      _id: 'user_faculty_1',
      name: 'Dr. Priya Sharma',
      email: 'faculty@srews.edu',
      passwordHash: facultyPass,
      role: 'faculty',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.push(faculty);

    // 3. Demo Student
    const demoStudentUser: MemoryUser = {
      _id: 'user_student_demo',
      name: 'Rahul Sharma',
      email: 'rahul@gmail.com',
      passwordHash: await studentPasswordHash('Rahul'),
      role: 'student',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.push(demoStudentUser);

    const demoStudent: MemoryStudent = {
      _id: 'stu_demo_1',
      userId: demoStudentUser._id,
      studentId: 'STU0001',
      name: 'Rahul Sharma',
      email: 'rahul@gmail.com',
      department: 'Computer Science',
      program: 'B.Tech CSE',
      semester: 4,
      enrollmentYear: 2022,
      assignedFaculty: faculty._id,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.students.push(demoStudent);

    // Demo student initial risk assessment
    const demoFeatures: IStudentFeatures = {
      gpa: 3.4,
      internal_marks: 78.0,
      assessment_avg: 74.0,
      failed_subjects: 0,
      performance_trend: 1,
      attendance_pct: 87.0,
      consecutive_absences: 1,
      attendance_trend: 1,
      missing_assignments: 0,
      late_submissions: 1,
      incomplete_assignments: 0,
      lms_logins_per_week: 14.5,
      participation_score: 82.0,
      prior_failures: 0,
      has_backlogs: 0,
      prior_risk_flag: 0,
      past_interventions: 0,
      intervention_success_rate: 0.0,
    };
    const demoMl = evaluateRiskInEngine(demoFeatures);
    this.riskAssessments.push({
      _id: 'risk_demo_1',
      student: demoStudent._id,
      features: demoFeatures,
      riskScore: demoMl.risk_score,
      riskProbability: demoMl.risk_probability,
      riskLevel: demoMl.risk_level,
      riskLabel: demoMl.risk_label,
      contributingFactors: demoMl.contributing_factors,
      modelName: 'XGBoost',
      modelVersion: '1.0',
      triggeredBy: faculty._id,
      createdAt: new Date(),
    });

    // 4. Generate 29 additional students with realistic risk profiles
    const FIRST_NAMES = [
      'Priya', 'Ananya', 'Vikram', 'Sneha', 'Karan', 'Divya', 'Amit', 'Pooja',
      'Rohan', 'Shreya', 'Nikhil', 'Kavya', 'Aditya', 'Nisha', 'Siddharth', 'Meera',
      'Harsh', 'Riya', 'Varun', 'Simran', 'Rajat', 'Ayesha', 'Deepak', 'Sonal',
      'Akash', 'Tanya', 'Manish', 'Pallavi', 'Arjun'
    ];
    const LAST_NAMES = [
      'Patel', 'Singh', 'Kumar', 'Verma', 'Gupta', 'Mehta', 'Shah', 'Joshi',
      'Nair', 'Reddy', 'Iyer', 'Pillai', 'Rao', 'Mishra', 'Chopra', 'Kapoor',
      'Malhotra', 'Bose', 'Chatterjee', 'Das'
    ];
    const DEPTS = ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Business'];

    for (let i = 0; i < FIRST_NAMES.length; i++) {
      const fn = FIRST_NAMES[i];
      const ln = LAST_NAMES[i % LAST_NAMES.length];
      const sName = `${fn} ${ln}`;
      const sEmail = `${fn.toLowerCase()}@gmail.com`;
      const isAtRisk = i % 3 === 0;

      const u: MemoryUser = {
        _id: `user_student_${i + 2}`,
        name: sName,
        email: sEmail,
        passwordHash: await studentPasswordHash(fn),
        role: 'student',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.users.push(u);

      const st: MemoryStudent = {
        _id: `stu_${i + 2}`,
        userId: u._id,
        studentId: `STU${String(i + 2).padStart(4, '0')}`,
        name: sName,
        email: sEmail,
        department: DEPTS[i % DEPTS.length],
        program: 'B.Tech',
        semester: (i % 8) + 1,
        enrollmentYear: 2022,
        assignedFaculty: faculty._id,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.students.push(st);

      // Student features
      const features: IStudentFeatures = {
        gpa: isAtRisk ? parseFloat((2.1 + (i % 5) * 0.15).toFixed(2)) : parseFloat((3.2 + (i % 6) * 0.12).toFixed(2)),
        internal_marks: isAtRisk ? 54.0 : 82.0,
        assessment_avg: isAtRisk ? 51.0 : 79.0,
        failed_subjects: isAtRisk ? 2 : 0,
        performance_trend: isAtRisk ? -1 : 1,
        attendance_pct: isAtRisk ? 64.0 : 88.0,
        consecutive_absences: isAtRisk ? 6 : 1,
        attendance_trend: isAtRisk ? -1 : 0,
        missing_assignments: isAtRisk ? 4 : 0,
        late_submissions: isAtRisk ? 3 : 1,
        incomplete_assignments: isAtRisk ? 2 : 0,
        lms_logins_per_week: isAtRisk ? 3.5 : 16.0,
        participation_score: isAtRisk ? 40.0 : 85.0,
        prior_failures: isAtRisk ? 1 : 0,
        has_backlogs: isAtRisk ? 1 : 0,
        prior_risk_flag: isAtRisk ? 1 : 0,
        past_interventions: isAtRisk ? 1 : 0,
        intervention_success_rate: isAtRisk ? 0.4 : 0.0,
      };

      const ml = evaluateRiskInEngine(features);

      // Historical assessments (3 timestamps)
      for (let k = 2; k >= 0; k--) {
        const d = new Date();
        d.setDate(d.getDate() - k * 14);
        const scoreAdjust = k > 0 ? (isAtRisk ? 7 : -5) : 0;
        const score = Math.max(0, Math.min(100, ml.risk_score + scoreAdjust));
        this.riskAssessments.push({
          _id: `risk_${st._id}_${k}`,
          student: st._id,
          features,
          riskScore: score,
          riskProbability: parseFloat((score / 100).toFixed(4)),
          riskLevel: score < 30 ? 'low' : score < 60 ? 'moderate' : score < 80 ? 'high' : 'critical',
          riskLabel: ml.risk_label,
          contributingFactors: ml.contributing_factors,
          modelName: 'XGBoost',
          modelVersion: '1.0',
          triggeredBy: faculty._id,
          createdAt: d,
        });
      }

      // Add interventions for at-risk students
      if (isAtRisk && i < 6) {
        const inv: MemoryIntervention = {
          _id: `inv_${i}`,
          student: st._id,
          assignedBy: faculty._id,
          type: ['tutoring', 'counselling', 'mentoring', 'study_plan'][i % 4],
          title: ['Mathematics Concept Review', 'Academic Counselling', 'Peer Mentoring Program', 'Targeted Study Plan'][i % 4],
          description: `Customized support plan assigned to assist ${st.name} in improving performance and attendance.`,
          status: i % 2 === 0 ? 'active' : 'planned',
          startDate: new Date(),
          riskLevelAtCreation: 'high',
          outcome: 'pending',
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        this.interventions.push(inv);

        // Notifications
        this.notifications.push({
          _id: `notif_st_${i}`,
          recipient: u._id,
          recipientRole: 'student',
          student: st._id,
          type: 'intervention_assigned',
          severity: 'info',
          title: 'Support Plan Assigned',
          message: `A new support plan has been assigned to you: "${inv.title}". Your faculty is here to help.`,
          actionLabel: 'View Support Plan',
          actionUrl: `/interventions`,
          isRead: false,
          createdAt: new Date(),
        });

        this.notifications.push({
          _id: `notif_fac_${i}`,
          recipient: faculty._id,
          recipientRole: 'faculty',
          student: st._id,
          type: 'risk_increase',
          severity: 'high_risk',
          title: `High Risk Alert: ${st.name}`,
          message: `${st.name}'s risk score has crossed the critical threshold. Immediate review recommended.`,
          actionLabel: 'View Student',
          actionUrl: `/students/${st._id}`,
          isRead: false,
          createdAt: new Date(),
        });
      }
    }

    console.log(`✅ MemoryStore ready with ${this.users.length} users, ${this.students.length} students, ${this.riskAssessments.length} risk assessments.`);
  }
}

export const memoryStore = new MemoryStore();
