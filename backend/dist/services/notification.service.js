"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.notifyFollowUpDue = exports.notifyMissedWork = exports.notifyInterventionAssigned = exports.notifyAttendanceWarning = exports.notifyRiskDecrease = exports.notifyRiskIncrease = exports.createNotification = void 0;
const Notification_1 = __importDefault(require("../models/Notification"));
const createNotification = async (params) => {
    return Notification_1.default.create({
        recipient: params.recipientId,
        recipientRole: params.recipientRole,
        student: params.studentId,
        type: params.type,
        severity: params.severity,
        title: params.title,
        message: params.message,
        actionLabel: params.actionLabel,
        actionUrl: params.actionUrl,
        groupKey: params.groupKey,
    });
};
exports.createNotification = createNotification;
const notifyRiskIncrease = async (facultyId, studentName, studentId, oldScore, newScore) => {
    const severity = newScore >= 80 ? 'high_risk' : 'warning';
    return (0, exports.createNotification)({
        recipientId: facultyId,
        recipientRole: 'faculty',
        studentId,
        type: 'risk_increase',
        severity,
        title: `Risk Increase: ${studentName}`,
        message: `${studentName}'s risk score increased from ${Math.round(oldScore)}% to ${Math.round(newScore)}%.`,
        actionLabel: 'View Student',
        actionUrl: `/students/${studentId}`,
        groupKey: `risk_${studentId}`,
    });
};
exports.notifyRiskIncrease = notifyRiskIncrease;
const notifyRiskDecrease = async (recipientId, recipientRole, studentName, studentId, oldScore, newScore) => {
    return (0, exports.createNotification)({
        recipientId,
        recipientRole,
        studentId,
        type: 'risk_decrease',
        severity: 'success',
        title: `Risk Improved: ${studentName}`,
        message: `${studentName}'s risk score decreased from ${Math.round(oldScore)}% to ${Math.round(newScore)}%.`,
        actionLabel: 'View Progress',
        actionUrl: `/students/${studentId}`,
    });
};
exports.notifyRiskDecrease = notifyRiskDecrease;
const notifyAttendanceWarning = async (recipientId, recipientRole, studentName, studentId, attendancePct) => {
    return (0, exports.createNotification)({
        recipientId,
        recipientRole,
        studentId,
        type: 'attendance_warning',
        severity: 'warning',
        title: 'Attendance Below Target',
        message: `${studentName}'s attendance has fallen to ${attendancePct}%, which is below the required threshold.`,
        actionLabel: 'View Attendance',
        actionUrl: `/students/${studentId}`,
        groupKey: `attendance_${studentId}`,
    });
};
exports.notifyAttendanceWarning = notifyAttendanceWarning;
const notifyInterventionAssigned = async (studentUserId, studentId, interventionTitle, interventionId) => {
    return (0, exports.createNotification)({
        recipientId: studentUserId,
        recipientRole: 'student',
        studentId,
        type: 'intervention_assigned',
        severity: 'info',
        title: 'Support Plan Assigned',
        message: `A new support plan has been assigned to you: "${interventionTitle}". Your faculty is here to help.`,
        actionLabel: 'View Support Plan',
        actionUrl: `/interventions/${interventionId}`,
    });
};
exports.notifyInterventionAssigned = notifyInterventionAssigned;
const notifyMissedWork = async (recipientId, recipientRole, studentName, studentId, missingCount) => {
    return (0, exports.createNotification)({
        recipientId,
        recipientRole,
        studentId,
        type: 'missed_work',
        severity: 'warning',
        title: 'Overdue Assignments',
        message: `${missingCount} assignment${missingCount > 1 ? 's are' : ' is'} currently overdue for ${studentName}.`,
        actionLabel: 'View Tasks',
        actionUrl: `/students/${studentId}`,
        groupKey: `missed_${studentId}`,
    });
};
exports.notifyMissedWork = notifyMissedWork;
const notifyFollowUpDue = async (facultyId, studentName, studentId, interventionId) => {
    return (0, exports.createNotification)({
        recipientId: facultyId,
        recipientRole: 'faculty',
        studentId,
        type: 'follow_up_due',
        severity: 'reminder',
        title: 'Follow-up Due Tomorrow',
        message: `Intervention follow-up for ${studentName} is due tomorrow. Please review their progress.`,
        actionLabel: 'Review Intervention',
        actionUrl: `/interventions/${interventionId}`,
    });
};
exports.notifyFollowUpDue = notifyFollowUpDue;
//# sourceMappingURL=notification.service.js.map