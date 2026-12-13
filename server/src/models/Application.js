const mongoose = require('mongoose');
const {
  PLATFORMS,
  JOB_TYPES,
  APPLICATION_STATUSES,
  PRIORITIES,
  APPLICATION_SOURCES,
} = require('../utils/constants');
const { normalizeText, normalizeUrl } = require('../utils/normalize');

function isValidOptionalUrl(value) {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const applicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [150, 'Company name cannot exceed 150 characters'],
    },
    jobTitle: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [150, 'Job title cannot exceed 150 characters'],
    },
    normalizedCompany: {
      type: String,
      select: false,
    },
    normalizedJobTitle: {
      type: String,
      select: false,
    },
    normalizedJobUrl: {
      type: String,
      select: false,
    },
    jobUrl: {
      type: String,
      trim: true,
      validate: {
        validator: isValidOptionalUrl,
        message: 'jobUrl must be a valid HTTP or HTTPS URL',
      },
    },
    platform: {
      type: String,
      enum: PLATFORMS,
      default: 'OTHER',
    },
    location: {
      type: String,
      trim: true,
      maxlength: [150, 'Location cannot exceed 150 characters'],
    },
    jobType: {
      type: String,
      enum: JOB_TYPES,
      default: 'FULL_TIME',
    },
    salary: {
      type: String,
      trim: true,
      maxlength: [100, 'Salary cannot exceed 100 characters'],
    },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: 'APPLIED',
    },
    priority: {
      type: String,
      enum: PRIORITIES,
      default: 'MEDIUM',
    },
    appliedAt: {
      type: Date,
      default: Date.now,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [5000, 'Notes cannot exceed 5000 characters'],
    },
    externalApplicationId: {
      type: String,
      trim: true,
      set(val) {
        // Ensure empty/null values are omitted so partial unique index never collides
        if (val === null || val === undefined || String(val).trim() === '') {
          return undefined;
        }
        return String(val).trim();
      },
    },
    source: {
      type: String,
      enum: APPLICATION_SOURCES,
      default: 'MANUAL',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.normalizedCompany;
        delete ret.normalizedJobTitle;
        delete ret.normalizedJobUrl;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Partial unique index prevents collisions when externalApplicationId is absent
applicationSchema.index(
  { userId: 1, platform: 1, externalApplicationId: 1 },
  {
    unique: true,
    partialFilterExpression: { externalApplicationId: { $type: 'string' } },
  }
);

applicationSchema.index({ userId: 1, status: 1, createdAt: -1 });
applicationSchema.index({ userId: 1, platform: 1, priority: 1, jobType: 1 });
applicationSchema.index({ userId: 1, appliedAt: -1 });
applicationSchema.index({ userId: 1, normalizedCompany: 1, normalizedJobTitle: 1 });

applicationSchema.pre('validate', function populateNormalizedFields(next) {
  if (this.company) {
    this.normalizedCompany = normalizeText(this.company);
  }
  if (this.jobTitle) {
    this.normalizedJobTitle = normalizeText(this.jobTitle);
  }
  if (this.jobUrl) {
    this.normalizedJobUrl = normalizeUrl(this.jobUrl);
  } else {
    this.normalizedJobUrl = undefined;
  }
  next();
});

module.exports = mongoose.model('Application', applicationSchema);
