const mongoose = require('mongoose');
const { INTERVIEW_OUTCOMES } = require('../utils/constants');

function isValidOptionalUrl(value) {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const interviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
      index: true,
    },
    round: {
      type: String,
      required: [true, 'Interview round is required'],
      trim: true,
      maxlength: [100, 'Round cannot exceed 100 characters'],
    },
    scheduledAt: {
      type: Date,
      required: [true, 'Scheduled date/time is required'],
    },
    meetingLink: {
      type: String,
      trim: true,
      validate: {
        validator: isValidOptionalUrl,
        message: 'meetingLink must be a valid HTTP or HTTPS URL',
      },
    },
    interviewer: {
      type: String,
      trim: true,
      maxlength: [150, 'Interviewer name cannot exceed 150 characters'],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [3000, 'Notes cannot exceed 3000 characters'],
    },
    outcome: {
      type: String,
      enum: INTERVIEW_OUTCOMES,
      default: 'PENDING',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

interviewSchema.index({ userId: 1, applicationId: 1, scheduledAt: 1 });

module.exports = mongoose.model('Interview', interviewSchema);
