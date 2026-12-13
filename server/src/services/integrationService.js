const Integration = require('../models/Integration');
const { env } = require('../config/env');
const { INTEGRATION_PROVIDERS } = require('../utils/constants');
const AppError = require('../utils/AppError');

/**
 * Extensible connector registry defining honest capability and configuration state
 * for each supported job/email provider.
 */
function getProviderCapability(provider) {
  switch (provider) {
    case 'GMAIL': {
      const configured = Boolean(
        env.oauth.gmail.clientId &&
          env.oauth.gmail.clientSecret &&
          env.oauth.gmail.redirectUri
      );
      return {
        provider: 'GMAIL',
        authType: 'OAUTH2',
        supported: true,
        configured,
        defaultStatus: configured ? 'DISCONNECTED' : 'NOT_CONFIGURED',
        reason: configured
          ? 'Gmail OAuth2 credentials are configured'
          : 'Gmail OAuth2 credentials (GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REDIRECT_URI) are not configured',
      };
    }
    case 'LINKEDIN':
    case 'NAUKRI':
    case 'INDEED':
    case 'WELLFOUND':
    case 'INTERNSHALA':
      return {
        provider,
        authType: 'OAUTH2',
        supported: false,
        configured: false,
        defaultStatus: 'NOT_SUPPORTED',
        reason: `${provider} does not provide an authorized public job-application sync integration in this release. Use structured import instead.`,
      };
    default:
      return {
        provider,
        authType: 'NONE',
        supported: false,
        configured: false,
        defaultStatus: 'NOT_SUPPORTED',
        reason: 'Unsupported provider',
      };
  }
}

/**
 * Lists all integration providers with the user's current connection state.
 */
async function listIntegrations(userId) {
  const userIntegrations = await Integration.find({ userId });
  const byProvider = new Map(userIntegrations.map((doc) => [doc.provider, doc]));

  return INTEGRATION_PROVIDERS.map((provider) => {
    const capability = getProviderCapability(provider);
    const existing = byProvider.get(provider);

    if (existing) {
      return {
        ...existing.toJSON(),
        supported: capability.supported,
        configured: capability.configured,
        availabilityNote: capability.reason,
      };
    }

    return {
      _id: null,
      userId,
      provider,
      connectionStatus: capability.defaultStatus,
      authType: capability.authType,
      syncEnabled: false,
      lastSyncedAt: null,
      nextSyncAt: null,
      supported: capability.supported,
      configured: capability.configured,
      availabilityNote: capability.reason,
    };
  });
}

/**
 * Initiates an authorized OAuth connection only if the provider is supported and configured.
 */
async function initiateConnect(userId, provider) {
  const normalizedProvider = provider.toUpperCase();
  const capability = getProviderCapability(normalizedProvider);

  if (!capability.supported) {
    throw new AppError(capability.reason, 501, 'PROVIDER_NOT_SUPPORTED');
  }

  if (!capability.configured) {
    throw new AppError(capability.reason, 400, 'PROVIDER_NOT_CONFIGURED');
  }

  // Only reached when real Gmail OAuth credentials are configured
  const params = new URLSearchParams({
    client_id: env.oauth.gmail.clientId,
    redirect_uri: env.oauth.gmail.redirectUri,
    response_type: 'code',
    scope: 'https://www.googleapis.com/auth/gmail.readonly',
    access_type: 'offline',
    prompt: 'consent',
    state: userId.toString(),
  });

  return {
    provider: normalizedProvider,
    authorizationUrl: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
  };
}

/**
 * Handles an OAuth callback only for supported and configured providers.
 */
async function handleCallback(_userId, provider, { code }) {
  const normalizedProvider = provider.toUpperCase();
  const capability = getProviderCapability(normalizedProvider);

  if (!capability.supported) {
    throw new AppError(capability.reason, 501, 'PROVIDER_NOT_SUPPORTED');
  }

  if (!capability.configured) {
    throw new AppError(capability.reason, 400, 'PROVIDER_NOT_CONFIGURED');
  }

  if (!code) {
    throw new AppError('Authorization code is required', 400, 'MISSING_AUTH_CODE');
  }

  throw new AppError(
    'Live OAuth token exchange is not implemented without external network authorization flow',
    501,
    'OAUTH_EXCHANGE_NOT_IMPLEMENTED'
  );
}

/**
 * Disconnects and removes stored tokens for a user's integration.
 */
async function disconnectIntegration(userId, integrationId) {
  const integration = await Integration.findOneAndDelete({ _id: integrationId, userId });
  if (!integration) {
    throw new AppError('Integration not found', 404, 'INTEGRATION_NOT_FOUND');
  }
  return integration;
}

module.exports = {
  getProviderCapability,
  listIntegrations,
  initiateConnect,
  handleCallback,
  disconnectIntegration,
};
