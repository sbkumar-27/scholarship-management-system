const mongoose = require('mongoose');

const scholarshipSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    provider: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    slots: { type: Number, required: true, min: 1 },
    deadline: { type: Date, required: true },
    description: { type: String, trim: true, default: '' },
    criteria: {
      minCgpa: { type: Number, min: 0, max: 10, default: 0 },
      maxIncome: { type: Number, min: 0, default: null },
      categories: { type: [String], default: [] },
      genders: { type: [String], default: [] },
      states: { type: [String], default: [] },
      courses: { type: [String], default: [] },
    },
    requiredDocs: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Scholarship', scholarshipSchema);
