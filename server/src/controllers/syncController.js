const syncService = require('../services/syncService');
const asyncHandler = require('../utils/asyncHandler');

const getSyncLogs = asyncHandler(async (req, res) => {
  const result = await syncService.getSyncLogs(req.user._id, req.query);
  res.status(200).json({
    success: true,
    data: result,
  });
});

const getSyncStatus = asyncHandler(async (req, res) => {
  const status = await syncService.getSyncStatus(req.user._id);
  res.status(200).json({
    success: true,
    data: status,
  });
});

const retrySync = asyncHandler(async (req, res) => {
  const log = await syncService.retrySync(req.user._id, req.params.integrationId);
  res.status(200).json({
    success: true,
    data: { log },
  });
});

module.exports = {
  getSyncLogs,
  getSyncStatus,
  retrySync,
};
