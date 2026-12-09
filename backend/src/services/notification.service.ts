import Notification from '../models/Notification';
import { Types } from 'mongoose';

interface CreateNotificationParams {
  recipientId: string | Types.ObjectId;
  recipientRole: string;
  studentId?: string | Types.ObjectId;
  type: string;
  severity: string;
  title: string;
  message: string;
  actionLabel?: string;
  actionUrl?: string;
  groupKey?: string;
}

export const createNotification = async (params: CreateNotificationParams) => {
  return Notification.create({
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

export const notifyRiskIncrease = async (
  facultyId: string | Types.ObjectId,
  studentName: string,
  studentId: string | Types.ObjectId,
  oldScore: number,
  newScore: number
) => {
  const severity = newScore >= 80 ? 'high_risk' : 'warning';
  return createNotification({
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

export const notifyRiskDecrease = async (
  recipientId: string | Types.ObjectId,
  recipientRole: string,
  studentName: string,
  studentId: string | Types.ObjectId,
  oldScore: number,
  newScore: number
) => {
  return createNotification({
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

export const notifyAttendanceWarning = async (
  recipientId: string | Types.ObjectId,
  recipientRole: string,
  studentName: string,
  studentId: string | Types.ObjectId,
  attendancePct: number
) => {
  return createNotification({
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

export const notifyInterventionAssigned = async (
  studentUserId: string | Types.ObjectId,
  studentId: string | Types.ObjectId,
  interventionTitle: string,
  interventionId: string | Types.ObjectId
) => {
  return createNotification({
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

export const notifyMissedWork = async (
  recipientId: string | Types.ObjectId,
  recipientRole: string,
  studentName: string,
  studentId: string | Types.ObjectId,
  missingCount: number
) => {
  return createNotification({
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

export const notifyFollowUpDue = async (
  facultyId: string | Types.ObjectId,
  studentName: string,
  studentId: string | Types.ObjectId,
  interventionId: string | Types.ObjectId
) => {
  return createNotification({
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
