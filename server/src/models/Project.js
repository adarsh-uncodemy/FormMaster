import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    baseUrl: {
      type: String,
      required: true,
      trim: true,
      validate: {
        validator(v) {
          try {
            const u = new URL(v);
            return u.protocol === 'http:' || u.protocol === 'https:';
          } catch {
            return false;
          }
        },
        message: 'baseUrl must be a valid http(s) URL',
      },
    },
  },
  { timestamps: true }
);

projectSchema.index({ userId: 1, name: 1 });

export const Project = mongoose.model('Project', projectSchema);
