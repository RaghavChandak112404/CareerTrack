const importService = require('../services/importService');
const asyncHandler = require('../utils/asyncHandler');

const previewImport = asyncHandler(async (req, res) => {
  const preview = await importService.previewImport(req.user._id, req.body.records);
  res.status(200).json({
    success: true,
    data: preview,
  });
});

const confirmImport = asyncHandler(async (req, res) => {
  const result = await importService.confirmImport(req.user._id, req.body.records);
  res.status(201).json({
    success: true,
    data: result,
  });
});

module.exports = { previewImport, confirmImport };
