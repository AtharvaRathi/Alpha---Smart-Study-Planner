import mongoose, { Document, Schema } from 'mongoose';

export interface ISubject extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  color: string;
  goalHours?: number;
  icon?: string;
  createdAt: Date;
  updatedAt: Date;
}

const subjectSchema = new Schema<ISubject>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  color: {
    type: String,
    required: true,
    default: '#3B82F6',
    match: [/^#[0-9A-F]{6}$/i, 'Please provide a valid hex color']
  },
  goalHours: {
    type: Number,
    min: 0,
    max: 168 // 1 week in hours
  },
  icon: {
    type: String,
    trim: true,
    maxlength: 50
  }
}, {
  timestamps: true
});

// Compound index for user-specific queries
subjectSchema.index({ userId: 1, name: 1 });

export const Subject = mongoose.model<ISubject>('Subject', subjectSchema);
