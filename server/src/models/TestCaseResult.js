import mongoose from 'mongoose';

const testCaseResultSchema = new mongoose.Schema(
  {
    runId: { type: mongoose.Schema.Types.ObjectId, ref: 'TestRun', required: true, index: true },
    caseKey: { type: String, required: true },
    title: { type: String, required: true },
    suite: { type: String, default: 'general' },
    status: {
      type: String,
      enum: ['passed', 'failed', 'skipped', 'error'],
      required: true,
    },
    durationMs: { type: Number, default: 0 },
    errorMessage: String,
    screenshotPath: String,
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const TestCaseResult = mongoose.model('TestCaseResult', testCaseResultSchema);
