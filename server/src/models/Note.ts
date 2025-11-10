import mongoose, { Document, Schema } from 'mongoose';

export interface INote extends Document {
  userId: mongoose.Types.ObjectId;
  subjectId?: mongoose.Types.ObjectId;
  title: string;
  content: string;
  resources: { label: string; url: string }[];
  createdAt: Date;
  updatedAt: Date;
}

const noteSchema = new Schema<INote>({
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
  content: {
    type: String,
    required: true,
    maxlength: 50000 // ~50KB for rich text content
  },
  resources: [{
    label: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },
    url: {
      type: String,
      required: true,
      trim: true,
      validate: {
        validator: function(v: string) {
          return /^https?:\/\/.+/.test(v);
        },
        message: 'URL must be valid and start with http:// or https://'
      }
    }
  }]
}, {
  timestamps: true
});

// Indexes for efficient queries
noteSchema.index({ userId: 1, subjectId: 1 });
noteSchema.index({ userId: 1, title: 'text', content: 'text' }); // Full-text search

export const Note = mongoose.model<INote>('Note', noteSchema);
