const integrationService = require('../services/integrationService');
const asyncHandler = require('../utils/asyncHandler');

const listIntegrations = asyncHandler(async (req, res) => {
  const integrations = await integrationService.listIntegrations(req.user._id);
  res.status(200).json({
    success: true,
    data: { integrations },
  });
});

const connectProvider = asyncHandler(async (req, res) => {
  const result = await integrationService.initiateConnect(req.user._id, req.params.provider);
  res.status(200).json({
    success: true,
    data: result,
  });
});

const handleCallback = asyncHandler(async (req, res) => {
  const result = await integrationService.handleCallback(
    req.user._id,
    req.params.provider,
    req.body
  );
  res.status(200).json({
    success: true,
    data: result,
  });
});

const disconnectIntegration = asyncHandler(async (req, res) => {
  await integrationService.disconnectIntegration(req.user._id, req.params.id);
  res.status(200).json({
    success: true,
    message: 'Integration disconnected successfully',
  });
});

module.exports = {
  listIntegrations,
  connectProvider,
  handleCallback,
  disconnectIntegration,
};
