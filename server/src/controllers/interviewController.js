const interviewService = require('../services/interviewService');
const asyncHandler = require('../utils/asyncHandler');

const getInterviews = asyncHandler(async (req, res) => {
  const interviews = await interviewService.getInterviews(req.user._id, req.query);
  res.status(200).json({
    success: true,
    data: { interviews },
  });
});

const createInterview = asyncHandler(async (req, res) => {
  const interview = await interviewService.createInterview(req.user._id, req.body);
  res.status(201).json({
    success: true,
    data: { interview },
  });
});

const updateInterview = asyncHandler(async (req, res) => {
  const interview = await interviewService.updateInterview(
    req.user._id,
    req.params.id,
    req.body
  );
  res.status(200).json({
    success: true,
    data: { interview },
  });
});

const deleteInterview = asyncHandler(async (req, res) => {
  await interviewService.deleteInterview(req.user._id, req.params.id);
  res.status(200).json({
    success: true,
    message: 'Interview deleted successfully',
  });
});

module.exports = {
  getInterviews,
  createInterview,
  updateInterview,
  deleteInterview,
};
