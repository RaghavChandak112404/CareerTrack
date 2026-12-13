const mongoose = require('mongoose');
const {
  INTEGRATION_PROVIDERS,
  CONNECTION_STATUSES,
  AUTH_TYPES,
} = require('../utils/constants');

const integrationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    provider: {
      type: String,
      enum: INTEGRATION_PROVIDERS,
      required: true,
    },
    connectionStatus: {
      type: String,
      enum: CONNECTION_STATUSES,
      default: 'NOT_CONFIGURED',
    },
    authType: {
      type: String,
      enum: AUTH_TYPES,
      default: 'OAUTH2',
    },
    encryptedAccessToken: {
      type: String,
      select: false,
    },
    encryptedRefreshToken: {
      type: String,
      select: false,
    },
    lastSyncedAt: {
      type: Date,
      default: null,
    },
    nextSyncAt: {
      type: Date,
      default: null,
    },
    syncEnabled: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.encryptedAccessToken;
        delete ret.encryptedRefreshToken;
        delete ret.__v;
        return ret;
      },
    },
  }
);

integrationSchema.index({ userId: 1, provider: 1 }, { unique: true });

module.exports = mongoose.model('Integration', integrationSchema);
