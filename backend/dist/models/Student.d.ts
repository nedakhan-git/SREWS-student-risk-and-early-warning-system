import mongoose, { Document, Types } from 'mongoose';
export interface IStudent extends Document {
    userId: Types.ObjectId;
    studentId: string;
    name: string;
    email: string;
    department: string;
    program: string;
    semester: number;
    enrollmentYear: number;
    phone?: string;
    avatar?: string;
    assignedFaculty?: Types.ObjectId;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<IStudent, {}, {}, {}, mongoose.Document<unknown, {}, IStudent, {}, {}> & IStudent & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=Student.d.ts.map