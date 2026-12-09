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
export declare const createNotification: (params: CreateNotificationParams) => Promise<import("mongoose").Document<unknown, {}, import("../models/Notification").INotification, {}, {}> & import("../models/Notification").INotification & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}>;
export declare const notifyRiskIncrease: (facultyId: string | Types.ObjectId, studentName: string, studentId: string | Types.ObjectId, oldScore: number, newScore: number) => Promise<import("mongoose").Document<unknown, {}, import("../models/Notification").INotification, {}, {}> & import("../models/Notification").INotification & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}>;
export declare const notifyRiskDecrease: (recipientId: string | Types.ObjectId, recipientRole: string, studentName: string, studentId: string | Types.ObjectId, oldScore: number, newScore: number) => Promise<import("mongoose").Document<unknown, {}, import("../models/Notification").INotification, {}, {}> & import("../models/Notification").INotification & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}>;
export declare const notifyAttendanceWarning: (recipientId: string | Types.ObjectId, recipientRole: string, studentName: string, studentId: string | Types.ObjectId, attendancePct: number) => Promise<import("mongoose").Document<unknown, {}, import("../models/Notification").INotification, {}, {}> & import("../models/Notification").INotification & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}>;
export declare const notifyInterventionAssigned: (studentUserId: string | Types.ObjectId, studentId: string | Types.ObjectId, interventionTitle: string, interventionId: string | Types.ObjectId) => Promise<import("mongoose").Document<unknown, {}, import("../models/Notification").INotification, {}, {}> & import("../models/Notification").INotification & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}>;
export declare const notifyMissedWork: (recipientId: string | Types.ObjectId, recipientRole: string, studentName: string, studentId: string | Types.ObjectId, missingCount: number) => Promise<import("mongoose").Document<unknown, {}, import("../models/Notification").INotification, {}, {}> & import("../models/Notification").INotification & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}>;
export declare const notifyFollowUpDue: (facultyId: string | Types.ObjectId, studentName: string, studentId: string | Types.ObjectId, interventionId: string | Types.ObjectId) => Promise<import("mongoose").Document<unknown, {}, import("../models/Notification").INotification, {}, {}> & import("../models/Notification").INotification & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}>;
export {};
//# sourceMappingURL=notification.service.d.ts.map