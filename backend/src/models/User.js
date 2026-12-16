import mongoose from 'mongoose';

export const PLAN_LIMITS = {
  freemium: { projects: 5, generations: 30 },
  pro: { projects: 50, generations: 500 },
};

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, default: '' },
    avatarColor: { type: String, default: '#144536' },
    plan: { type: String, enum: ['freemium', 'pro'], default: 'freemium' },
    isDemo: { type: Boolean, default: false },
    termsAcceptedAt: Date,
    onboardingDone: { type: Boolean, default: false },
    otpHash: { type: String, select: false },
    otpExpiresAt: { type: Date, select: false },
    otpAttempts: { type: Number, default: 0, select: false },
    preferences: {
      editorTheme: { type: String, enum: ['light', 'dark'], default: 'light' },
      defaultViewport: { type: String, enum: ['desktop', 'tablet', 'mobile'], default: 'desktop' },
      autoRunTests: { type: Boolean, default: false },
      emailNotifications: { type: Boolean, default: true },
    },
    usage: {
      periodStart: { type: Date, default: () => new Date() },
      briefs: { type: Number, default: 0 },
      blends: { type: Number, default: 0 },
      generations: { type: Number, default: 0 },
      edits: { type: Number, default: 0 },
      exports: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

userSchema.methods.toPublic = function toPublic() {
  return {
    id: this._id,
    email: this.email,
    name: this.name,
    avatarColor: this.avatarColor,
    plan: this.plan,
    isDemo: this.isDemo,
    onboardingDone: this.onboardingDone,
    preferences: this.preferences,
    usage: this.usage,
    limits: PLAN_LIMITS[this.plan],
    createdAt: this.createdAt,
  };
};

export const User = mongoose.model('User', userSchema);
