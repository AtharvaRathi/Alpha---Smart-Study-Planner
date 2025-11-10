import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcrypt';

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  emailVerified: boolean;
  avatarUrl?: string;
  preferences: {
    theme: 'light' | 'dark' | 'system';
    pomodoro: {
      focusMins: number;
      shortBreakMins: number;
      longBreakMins: number;
      longBreakEvery: number;
    };
    timezone: string;
  };
  streak: {
    current: number;
    longest: number;
    lastActiveDate?: Date;
  };
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const userSchema = new Schema<IUser>({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
  },
  passwordHash: {
    type: String,
    required: true
  },
  emailVerified: {
    type: Boolean,
    default: false
  },
  avatarUrl: {
    type: String,
    trim: true
  },
  preferences: {
    theme: {
      type: String,
      enum: ['light', 'dark', 'system'],
      default: 'system'
    },
    pomodoro: {
      focusMins: { type: Number, default: 25, min: 1, max: 60 },
      shortBreakMins: { type: Number, default: 5, min: 1, max: 30 },
      longBreakMins: { type: Number, default: 15, min: 1, max: 60 },
      longBreakEvery: { type: Number, default: 4, min: 1, max: 10 }
    },
    timezone: {
      type: String,
      default: 'UTC'
    }
  },
  streak: {
    current: { type: Number, default: 0 },
    longest: { type: Number, default: 0 },
    lastActiveDate: { type: Date }
  }
}, {
  timestamps: true
});

// Note: email field already has unique: true which creates an index automatically
// No need for explicit index({ email: 1 })

// Password comparison method
userSchema.methods.comparePassword = async function(candidatePassword: string): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
  if (!this.isModified('passwordHash')) return next();

  try {
    const saltRounds = 12;
    this.passwordHash = await bcrypt.hash(this.passwordHash, saltRounds);
    next();
  } catch (error) {
    next(error as Error);
  }
});

export const User = mongoose.model<IUser>('User', userSchema);
