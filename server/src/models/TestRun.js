import mongoose from 'mongoose';

const summarySchema = new mongoose.Schema(
  {
    total: { type: Number, default: 0 },
    passed: { type: Number, default: 0 },
    failed: { type: Number, default: 0 },
    skipped: { type: Number, default: 0 },
  },
  { _id: false }
);

const testRunSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    targetUrl: { type: String, required: true },
    suites: [{ type: String }], // e.g. ['smoke', 'forms', 'validation']
    status: {
      type: String,
      enum: ['queued', 'running', 'completed', 'failed', 'cancelled'],
      default: 'queued',
      index: true,
    },
    startedAt: Date,
    finishedAt: Date,
    durationMs: Number,
    summary: { type: summarySchema, default: () => ({}) },
    errorMessage: String,
  },
  { timestamps: true }
);

export const TestRun = mongoose.model('TestRun', testRunSchema);
