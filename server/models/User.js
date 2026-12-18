const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const documentSchema = new mongoose.Schema(
  {
    docType: {
      type: String,
      enum: ['incomeCertificate', 'marksheet', 'communityCertificate', 'idProof'],
      required: true,
    },
    filePath: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const aiCheckSchema = new mongoose.Schema(
  {
    field: { type: String, required: true },
    entered: { type: String, default: '' },
    found: { type: String, default: '' },
    match: { type: Boolean, required: true },
  },
  { _id: false }
);

const externalScholarshipSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    provider: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    verified: { type: Boolean, default: false },
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true, default: '' },
    password: { type: String, required: true },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },
    designation: { type: String, trim: true, default: '' },
    address: { type: String, trim: true, default: '' },
    profile: {
      personal: {
        dob: { type: Date },
        gender: { type: String, enum: ['Male', 'Female', 'Other'] },
        category: { type: String, enum: ['General', 'OBC', 'SC', 'ST', 'EWS'] },
        state: { type: String, trim: true },
        address: { type: String, trim: true },
      },
      education: {
        college: { type: String, trim: true },
        course: { type: String, trim: true },
        year: { type: Number, min: 1, max: 5 },
        cgpa: { type: Number, min: 0, max: 10 },
        class12Percent: { type: Number, min: 0, max: 100 },
      },
      family: {
        fatherName: { type: String, trim: true },
        motherName: { type: String, trim: true },
        occupation: { type: String, trim: true },
        annualIncome: { type: Number, min: 0 },
      },
    },
    documents: { type: [documentSchema], default: [] },
    verification: {
      status: {
        type: String,
        enum: ['incomplete', 'pending', 'ai_verified', 'ai_flagged', 'admin_verified', 'rejected'],
        default: 'incomplete',
      },
      aiChecks: { type: [aiCheckSchema], default: [] },
      adminRemark: { type: String, default: '' },
      updatedAt: { type: Date },
    },
    externalScholarships: { type: [externalScholarshipSchema], default: [] },
    onboardingComplete: { type: Boolean, default: false },
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) {
    return next();
  }
  this.password = await bcrypt.hash(this.password, 10);
  return next();
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.password;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
