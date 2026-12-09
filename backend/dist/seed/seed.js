"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config({ path: require('path').join(__dirname, '../../.env') });
const mongoose_1 = __importDefault(require("mongoose"));
const User_1 = __importDefault(require("../models/User"));
const Student_1 = __importDefault(require("../models/Student"));
const RiskAssessment_1 = __importDefault(require("../models/RiskAssessment"));
const Intervention_1 = __importDefault(require("../models/Intervention"));
const Notification_1 = __importDefault(require("../models/Notification"));
const AuditLog_1 = __importDefault(require("../models/AuditLog"));
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/srews';
const DEPARTMENTS = ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Business'];
const PROGRAMS = ['B.Tech', 'B.Sc', 'BBA', 'MBA', 'M.Tech'];
function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function randFloat(min, max, dp = 1) { return parseFloat((Math.random() * (max - min) + min).toFixed(dp)); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function generateFeatures(isAtRisk) {
    const difficulty = isAtRisk ? randFloat(0.55, 0.95, 2) : randFloat(0.05, 0.45, 2);
    return {
        gpa: parseFloat((4.0 - difficulty * 3.5 + randFloat(-0.3, 0.3)).toFixed(2)),
        internal_marks: parseFloat(Math.max(0, Math.min(100, 80 - difficulty * 50 + randFloat(-8, 8))).toFixed(1)),
        assessment_avg: parseFloat(Math.max(0, Math.min(100, 75 - difficulty * 45 + randFloat(-10, 10))).toFixed(1)),
        failed_subjects: Math.round(Math.max(0, difficulty * 4 + randInt(0, 1))),
        performance_trend: isAtRisk ? -1 : pick([-1, 0, 0, 1]),
        attendance_pct: parseFloat(Math.max(20, Math.min(100, 95 - difficulty * 55 + randFloat(-7, 7))).toFixed(1)),
        consecutive_absences: Math.round(Math.max(0, difficulty * 12 + randInt(0, 2))),
        attendance_trend: isAtRisk ? pick([-1, -1, 0]) : pick([0, 0, 1]),
        missing_assignments: Math.round(Math.max(0, difficulty * 6 + randInt(0, 1))),
        late_submissions: Math.round(Math.max(0, difficulty * 4 + randInt(0, 2))),
        incomplete_assignments: Math.round(Math.max(0, difficulty * 3 + randInt(0, 1))),
        lms_logins_per_week: parseFloat(Math.max(0, 15 - difficulty * 13 + randFloat(-2, 2)).toFixed(1)),
        participation_score: parseFloat(Math.max(0, Math.min(100, 85 - difficulty * 60 + randFloat(-10, 10))).toFixed(1)),
        prior_failures: Math.round(Math.max(0, difficulty * 3 + randInt(0, 1))),
        has_backlogs: isAtRisk ? randInt(0, 1) : 0,
        prior_risk_flag: isAtRisk ? 1 : 0,
        past_interventions: isAtRisk ? randInt(0, 3) : 0,
        intervention_success_rate: isAtRisk ? randFloat(0.2, 0.7, 2) : 0.0,
    };
}
function scoreToLevel(score) {
    if (score < 30)
        return 'low';
    if (score < 60)
        return 'moderate';
    if (score < 80)
        return 'high';
    return 'critical';
}
function scoreToLabel(score) {
    const level = scoreToLevel(score);
    const labels = {
        low: 'Low Risk — Student appears stable',
        moderate: 'Moderate Risk — Warning signs exist; monitoring recommended',
        high: 'High Risk — Faculty intervention recommended',
        critical: 'Critical Risk — Immediate review and intervention required',
    };
    return labels[level];
}
function computeRiskScore(f) {
    const signal = 0.25 * (1 - Math.max(0, f.gpa) / 4.0) +
        0.20 * (1 - f.attendance_pct / 100) +
        0.15 * (f.missing_assignments / 10) +
        0.15 * (f.failed_subjects / 6) +
        0.10 * (f.consecutive_absences / 20) +
        0.10 * (1 - f.lms_logins_per_week / 20) +
        0.05 * (f.performance_trend === -1 ? 1 : 0);
    return Math.max(0, Math.min(100, signal * 120 + randFloat(-5, 5)));
}
const FIRST_NAMES = ['Arjun', 'Priya', 'Rahul', 'Ananya', 'Vikram', 'Sneha', 'Karan', 'Divya', 'Amit', 'Pooja',
    'Rohan', 'Shreya', 'Nikhil', 'Kavya', 'Aditya', 'Nisha', 'Siddharth', 'Meera', 'Harsh', 'Riya',
    'Varun', 'Simran', 'Rajat', 'Ayesha', 'Deepak', 'Sonal', 'Akash', 'Tanya', 'Manish', 'Pallavi'];
const LAST_NAMES = ['Sharma', 'Patel', 'Singh', 'Kumar', 'Verma', 'Gupta', 'Mehta', 'Shah', 'Joshi', 'Nair',
    'Reddy', 'Iyer', 'Pillai', 'Rao', 'Mishra', 'Chopra', 'Kapoor', 'Malhotra', 'Bose', 'Chatterjee'];
async function seed() {
    await mongoose_1.default.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');
    // Clear existing data
    await Promise.all([
        User_1.default.deleteMany({}), Student_1.default.deleteMany({}),
        RiskAssessment_1.default.deleteMany({}), Intervention_1.default.deleteMany({}),
        Notification_1.default.deleteMany({}), AuditLog_1.default.deleteMany({}),
    ]);
    console.log('🗑️  Cleared existing data');
    // ── Create application accounts ──────────────────────────────────────────
    const [adminUser, facultyUser] = await Promise.all([
        User_1.default.create({ name: 'Neda Khan', email: 'nedakhannn@gmail.com', password: 'neda123', role: 'admin' }),
        User_1.default.create({ name: 'Dr. Priya Sharma', email: 'faculty@srews.edu', password: 'Faculty@123', role: 'faculty' }),
    ]);
    console.log('✅ Created admin + faculty accounts');
    // ── Create 30 synthetic students ──────────────────────────────────────────
    const studentUsers = [];
    // Rahul is created below as the demo student, so use each name exactly once.
    const namedStudents = FIRST_NAMES.filter((firstName) => firstName !== 'Rahul');
    for (let i = 0; i < namedStudents.length; i++) {
        const firstName = namedStudents[i];
        const lastName = LAST_NAMES[i % LAST_NAMES.length];
        const name = `${firstName} ${lastName}`;
        const email = `${firstName.toLowerCase()}@gmail.com`;
        const password = `${firstName.toLowerCase()}123`;
        const u = await User_1.default.create({ name, email, password, role: 'student' });
        studentUsers.push(u);
    }
    // Link demo student
    const demoStudentUser = await User_1.default.create({
        name: 'Rahul Sharma', email: 'rahul@gmail.com', password: 'rahul123', role: 'student',
    });
    const allStudentUsers = [...studentUsers, demoStudentUser];
    console.log(`✅ Created ${allStudentUsers.length} student user accounts`);
    // ── Create student profiles ───────────────────────────────────────────────
    const students = await Promise.all(allStudentUsers.map(async (u, i) => {
        const isAtRisk = i % 3 === 0; // ~33% at risk
        const dept = DEPARTMENTS[i % DEPARTMENTS.length];
        const prog = PROGRAMS[i % PROGRAMS.length];
        return Student_1.default.create({
            userId: u._id,
            studentId: `STU${String(i + 1).padStart(4, '0')}`,
            name: u.name,
            email: u.email,
            department: dept,
            program: prog,
            semester: randInt(1, 8),
            enrollmentYear: randInt(2021, 2024),
            assignedFaculty: facultyUser._id,
            isActive: true,
        });
    }));
    console.log(`✅ Created ${students.length} student profiles`);
    // ── Generate risk assessments ─────────────────────────────────────────────
    for (let i = 0; i < students.length; i++) {
        const isAtRisk = i % 3 === 0;
        // Generate 3 historical assessments per student
        for (let j = 2; j >= 0; j--) {
            const features = generateFeatures(j === 0 ? isAtRisk : Math.random() > 0.5);
            const riskScore = parseFloat(computeRiskScore(features).toFixed(1));
            const riskLevel = scoreToLevel(riskScore);
            const assessmentDate = new Date();
            assessmentDate.setDate(assessmentDate.getDate() - j * 14); // 2 weeks apart
            await RiskAssessment_1.default.create({
                student: students[i]._id,
                features,
                riskScore,
                riskProbability: parseFloat((riskScore / 100).toFixed(4)),
                riskLevel,
                riskLabel: scoreToLabel(riskScore),
                contributingFactors: [
                    {
                        feature: 'attendance_pct', label: 'Attendance Percentage',
                        shap_value: isAtRisk ? 0.15 : -0.08,
                        direction: isAtRisk ? 'increases_risk' : 'decreases_risk',
                        magnitude: 'high', explanation: isAtRisk ? 'low attendance' : 'regular attendance',
                    },
                    {
                        feature: 'gpa', label: 'GPA / Academic Grade',
                        shap_value: isAtRisk ? 0.12 : -0.10,
                        direction: isAtRisk ? 'increases_risk' : 'decreases_risk',
                        magnitude: 'high', explanation: isAtRisk ? 'low GPA' : 'strong GPA',
                    },
                    {
                        feature: 'missing_assignments', label: 'Missing Assignments',
                        shap_value: isAtRisk ? 0.09 : -0.03,
                        direction: isAtRisk ? 'increases_risk' : 'decreases_risk',
                        magnitude: 'medium', explanation: isAtRisk ? 'missing assignments' : 'all assignments submitted',
                    },
                ],
                modelName: 'XGBoost',
                modelVersion: '1.0',
                triggeredBy: facultyUser._id,
                createdAt: assessmentDate,
            });
        }
    }
    console.log(`✅ Generated risk assessments for all students`);
    // ── Create sample interventions ───────────────────────────────────────────
    const atRiskStudents = students.filter((_, i) => i % 3 === 0).slice(0, 5);
    const interventionTypes = ['tutoring', 'counselling', 'mentoring', 'study_plan', 'attendance_monitoring'];
    for (let i = 0; i < atRiskStudents.length; i++) {
        const student = atRiskStudents[i];
        const intervention = await Intervention_1.default.create({
            student: student._id,
            assignedBy: facultyUser._id,
            type: interventionTypes[i % interventionTypes.length],
            title: `${['Mathematics Tutoring', 'Academic Counselling', 'Peer Mentoring', 'Personalised Study Plan', 'Attendance Support'][i]} Program`,
            description: `Support plan assigned to help ${student.name} improve academic performance and reduce risk factors.`,
            status: pick(['planned', 'active', 'active', 'completed']),
            startDate: new Date(),
            followUpDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            riskLevelAtCreation: 'high',
            outcome: 'pending',
        });
        // Create notification for student
        await Notification_1.default.create({
            recipient: student.userId,
            recipientRole: 'student',
            student: student._id,
            type: 'intervention_assigned',
            severity: 'info',
            title: 'Support Plan Assigned',
            message: `A new support plan has been assigned to you: "${intervention.title}". Your faculty is here to help.`,
            actionLabel: 'View Support Plan',
            actionUrl: `/interventions/${intervention._id}`,
        });
        // Create notification for faculty
        await Notification_1.default.create({
            recipient: facultyUser._id,
            recipientRole: 'faculty',
            student: student._id,
            type: 'risk_increase',
            severity: 'warning',
            title: `High Risk: ${student.name}`,
            message: `${student.name}'s risk score is elevated. An intervention has been assigned.`,
            actionLabel: 'View Student',
            actionUrl: `/students/${student._id}`,
        });
    }
    console.log(`✅ Created interventions + notifications`);
    // ── Audit log for seed ────────────────────────────────────────────────────
    await AuditLog_1.default.create({
        user: adminUser._id,
        userEmail: 'nedakhannn@gmail.com',
        userRole: 'admin',
        action: 'seed_database',
        resource: 'System',
        details: { studentsCreated: students.length, interventionsCreated: atRiskStudents.length },
    });
    console.log('\n🎉 Seed complete!');
    console.log('─'.repeat(50));
    console.log('Application accounts:');
    console.log('  Admin:   nedakhannn@gmail.com');
    console.log('  Faculty: faculty@srews.edu / Faculty@123');
    console.log('  Student: student@srews.edu / Student@123');
    console.log('─'.repeat(50));
    await mongoose_1.default.disconnect();
}
seed().catch((err) => {
    console.error('❌ Seed failed:', err);
    process.exit(1);
});
//# sourceMappingURL=seed.js.map