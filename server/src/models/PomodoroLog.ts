import mongoose, { Document, Schema } from 'mongoose';

export interface IPomodoroLog extends Document {
  userId: mongoose.Types.ObjectId;
  subjectId?: mongoose.Types.ObjectId;
  startedAt: Date;
  endedAt: Date;
  durationMins: number;
  type: 'focus' | 'break';
}

const pomodoroLogSchema = new Schema<IPomodoroLog>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  subjectId: {
    type: Schema.Types.ObjectId,
    ref: 'Subject'
  },
  startedAt: {
    type: Date,
    required: true
  },
  endedAt: {
    type: Date,
    required: true,
    validate: {
      validator: function(this: IPomodoroLog, value: Date) {
        return value > this.startedAt;
      },
      message: 'End time must be after start time'
    }
  },
  durationMins: {
    type: Number,
    required: true,
    min: 1,
    max: 120
  },
  type: {
    type: String,
    enum: ['focus', 'break'],
    required: true
  }
}, {
  timestamps: true
});

// Indexes for analytics queries
pomodoroLogSchema.index({ userId: 1, startedAt: -1 });
pomodoroLogSchema.index({ userId: 1, subjectId: 1, startedAt: -1 });

export const PomodoroLog = mongoose.model<IPomodoroLog>('PomodoroLog', pomodoroLogSchema);
