const Integration = require('../models/Integration');
const SyncLog = require('../models/SyncLog');
const { listIntegrations } = require('./integrationService');
const AppError = require('../utils/AppError');

/**
 * Retrieves paginated sync logs scoped to the authenticated user.
 */
async function getSyncLogs(userId, query = {}) {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 20, 1), 100);
  const skip = (page - 1) * limit;

  const filter = { userId };
  if (query.provider) {
    filter.provider = query.provider.toUpperCase();
  }
  if (query.status) {
    filter.status = query.status.toUpperCase();
  }

  const [logs, total] = await Promise.all([
    SyncLog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    SyncLog.countDocuments(filter),
  ]);

  return {
    logs,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

/**
 * Returns honest synchronization status across all providers for the user.
 */
async function getSyncStatus(userId) {
  const [providers, latestLogs] = await Promise.all([
    listIntegrations(userId),
    SyncLog.find({ userId }).sort({ createdAt: -1 }).limit(5),
  ]);

  const connectedCount = providers.filter((p) => p.connectionStatus === 'CONNECTED').length;

  return {
    connectedCount,
    totalProviders: providers.length,
    providers: providers.map((p) => ({
      provider: p.provider,
      connectionStatus: p.connectionStatus,
      syncEnabled: p.syncEnabled,
      lastSyncedAt: p.lastSyncedAt,
      nextSyncAt: p.nextSyncAt,
      supported: p.supported,
      configured: p.configured,
      availabilityNote: p.availabilityNote,
    })),
    recentLogs: latestLogs,
  };
}

/**
 * Attempts to retry synchronization for a user's integration.
 * Refuses to simulate success if the integration is not connected/configured.
 */
async function retrySync(userId, integrationId) {
  const integration = await Integration.findOne({ _id: integrationId, userId });
  if (!integration) {
    throw new AppError('Integration not found', 404, 'INTEGRATION_NOT_FOUND');
  }

  if (integration.connectionStatus !== 'CONNECTED') {
    throw new AppError(
      `Cannot sync ${integration.provider}: integration status is ${integration.connectionStatus}`,
      400,
      'INTEGRATION_NOT_CONNECTED'
    );
  }

  // Record an honest failed log if no live connector implementation is active
  const log = await SyncLog.create({
    userId,
    integrationId: integration._id,
    provider: integration.provider,
    status: 'FAILED',
    recordsFetched: 0,
    recordsCreated: 0,
    recordsUpdated: 0,
    errorMessage: 'External connector synchronization is not enabled in this MVP',
    startedAt: new Date(),
    completedAt: new Date(),
  });

  return log;
}

module.exports = {
  getSyncLogs,
  getSyncStatus,
  retrySync,
};
