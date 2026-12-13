const applicationService = require('../services/applicationService');
const asyncHandler = require('../utils/asyncHandler');

const createApplication = asyncHandler(async (req, res) => {
  const application = await applicationService.createApplication(req.user._id, req.body);
  res.status(201).json({
    success: true,
    data: { application },
  });
});

const getApplications = asyncHandler(async (req, res) => {
  const result = await applicationService.getApplications(req.user._id, req.query);
  res.status(200).json({
    success: true,
    data: result,
  });
});

const getApplicationById = asyncHandler(async (req, res) => {
  const application = await applicationService.getApplicationById(req.user._id, req.params.id);
  res.status(200).json({
    success: true,
    data: { application },
  });
});

const updateApplication = asyncHandler(async (req, res) => {
  const application = await applicationService.updateApplication(
    req.user._id,
    req.params.id,
    req.body
  );
  res.status(200).json({
    success: true,
    data: { application },
  });
});

const deleteApplication = asyncHandler(async (req, res) => {
  await applicationService.deleteApplication(req.user._id, req.params.id);
  res.status(200).json({
    success: true,
    message: 'Application deleted successfully',
  });
});

const getApplicationStats = asyncHandler(async (req, res) => {
  const stats = await applicationService.getApplicationStats(req.user._id);
  res.status(200).json({
    success: true,
    data: { stats },
  });
});

module.exports = {
  createApplication,
  getApplications,
  getApplicationById,
  updateApplication,
  deleteApplication,
  getApplicationStats,
};
