import mongoose from 'mongoose';

const usageLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
    kind: { type: String, enum: ['brief', 'blend', 'generation', 'edit', 'export'], required: true },
    engine: { type: String, enum: ['claude', 'builtin'], default: 'builtin' },
    ms: Number,
  },
  { timestamps: true }
);

export const UsageLog = mongoose.model('UsageLog', usageLogSchema);
