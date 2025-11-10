import mongoose, { Document, Schema } from 'mongoose';

export interface IAnalyticsSnapshot extends Document {
  userId: mongoose.Types.ObjectId;
  date: Date;
  totalFocusMins: number;
  tasksCompleted: number;
  sessionsCount: number;
  perSubject: {
    subjectId: mongoose.Types.ObjectId;
    focusMins: number;
  }[];
}

const analyticsSnapshotSchema = new Schema<IAnalyticsSnapshot>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  totalFocusMins: {
    type: Number,
    default: 0,
    min: 0
  },
  tasksCompleted: {
    type: Number,
    default: 0,
    min: 0
  },
  sessionsCount: {
    type: Number,
    default: 0,
    min: 0
  },
  perSubject: [{
    subjectId: {
      type: Schema.Types.ObjectId,
      ref: 'Subject',
      required: true
    },
    focusMins: {
      type: Number,
      default: 0,
      min: 0
    }
  }]
}, {
  timestamps: true
});

// Compound index for efficient queries
analyticsSnapshotSchema.index({ userId: 1, date: -1 }, { unique: true });

export const AnalyticsSnapshot = mongoose.model<IAnalyticsSnapshot>('AnalyticsSnapshot', analyticsSnapshotSchema);
