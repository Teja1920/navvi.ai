import mongoose from 'mongoose';

const { Mixed } = mongoose.Schema.Types;

const activitySchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['Planner', 'UI Builder', 'Code Assistant', 'Debugger', 'Testing'], required: true },
    status: { type: String, enum: ['Queued', 'Running', 'Completed', 'Needs Review', 'Failed'], default: 'Completed' },
    title: String,
    details: [String],
    at: { type: Date, default: Date.now },
  },
  { _id: true }
);

const snapshotSchema = new mongoose.Schema(
  {
    label: String,
    app: Mixed,
    at: { type: Date, default: Date.now },
  },
  { _id: true }
);

const testRunSchema = new mongoose.Schema(
  {
    at: { type: Date, default: Date.now },
    summary: Mixed,
    checks: Mixed,
  },
  { _id: true }
);

const projectSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    idea: { type: String, required: true },
    metadata: {
      targetUsers: String,
      platformGoal: String,
    },
    status: { type: String, enum: ['Draft', 'Brief', 'Blended', 'Built', 'Exported'], default: 'Draft' },
    brief: Mixed, // structured AI Product Brief
    briefConfirmed: { type: Boolean, default: false },
    selectedTemplates: [String],
    blend: Mixed, // proposal + resolutions + merged sitemap
    app: Mixed, // generated app: { theme, nav, pages[{ id, name, route, sections[] }] }
    sampleData: { type: Boolean, default: true },
    snapshots: { type: [snapshotSchema], default: [] },
    activity: { type: [activitySchema], default: [] },
    testRuns: { type: [testRunSchema], default: [] },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Project = mongoose.model('Project', projectSchema);
