import mongoose, { Document, Schema } from 'mongoose';

export interface ISession extends Document {
  userId: mongoose.Types.ObjectId;
  subjectId?: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  start: Date;
  end: Date;
  location?: string;
  recurrence?: {
    freq: 'daily' | 'weekly';
    interval: number;
    byWeekday?: number[]; // 0-6 for Sunday-Saturday
  };
  createdAt: Date;
  updatedAt: Date;
}

const sessionSchema = new Schema<ISession>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  subjectId: {
    type: Schema.Types.ObjectId,
    ref: 'Subject'
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    trim: true,
    maxlength: 1000
  },
  start: {
    type: Date,
    required: true
  },
  end: {
    type: Date,
    required: true,
    validate: {
      validator: function(this: ISession, value: Date) {
        return value > this.start;
      },
      message: 'End time must be after start time'
    }
  },
  location: {
    type: String,
    trim: true,
    maxlength: 300
  },
  recurrence: {
    freq: {
      type: String,
      enum: ['daily', 'weekly']
    },
    interval: {
      type: Number,
      min: 1,
      max: 365
    },
    byWeekday: [{
      type: Number,
      min: 0,
      max: 6
    }]
  }
}, {
  timestamps: true
});

// Indexes for efficient queries
sessionSchema.index({ userId: 1, start: 1, end: 1 });
sessionSchema.index({ userId: 1, subjectId: 1 });

export const Session = mongoose.model<ISession>('Session', sessionSchema);
