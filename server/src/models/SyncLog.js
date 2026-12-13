const mongoose = require('mongoose');
const { INTEGRATION_PROVIDERS, SYNC_STATUSES } = require('../utils/constants');

const syncLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    integrationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Integration',
      required: true,
      index: true,
    },
    provider: {
      type: String,
      enum: INTEGRATION_PROVIDERS,
      required: true,
    },
    status: {
      type: String,
      enum: SYNC_STATUSES,
      required: true,
    },
    recordsFetched: {
      type: Number,
      default: 0,
      min: 0,
    },
    recordsCreated: {
      type: Number,
      default: 0,
      min: 0,
    },
    recordsUpdated: {
      type: Number,
      default: 0,
      min: 0,
    },
    errorMessage: {
      type: String,
      default: null,
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: {
      type: Date,
      default: null,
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

syncLogSchema.index({ userId: 1, createdAt: -1 });
syncLogSchema.index({ userId: 1, integrationId: 1, createdAt: -1 });

module.exports = mongoose.model('SyncLog', syncLogSchema);
