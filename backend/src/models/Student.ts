import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IStudent extends Document {
  userId: Types.ObjectId;      // linked User account
  studentId: string;           // e.g. STU0001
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

const StudentSchema = new Schema<IStudent>(
  {
    userId:          { type: Schema.Types.ObjectId, ref: 'User', required: true },
    studentId:       { type: String, required: true, unique: true },
    name:            { type: String, required: true },
    email:           { type: String, required: true },
    department:      { type: String, required: true },
    program:         { type: String, required: true },
    semester:        { type: Number, required: true, min: 1, max: 8 },
    enrollmentYear:  { type: Number, required: true },
    phone:           { type: String },
    avatar:          { type: String },
    assignedFaculty: { type: Schema.Types.ObjectId, ref: 'User' },
    isActive:        { type: Boolean, default: true },
  },
  { timestamps: true }
);

StudentSchema.index({ department: 1, semester: 1 });

export default mongoose.model<IStudent>('Student', StudentSchema);
