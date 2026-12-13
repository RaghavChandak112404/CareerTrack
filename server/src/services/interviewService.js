const Application = require('../models/Application');
const Interview = require('../models/Interview');
const AppError = require('../utils/AppError');

const ALLOWED_UPDATE_FIELDS = [
  'round',
  'scheduledAt',
  'meetingLink',
  'interviewer',
  'notes',
  'outcome',
];

/**
 * Lists interviews scoped to the authenticated user, optionally filtered by applicationId.
 */
async function getInterviews(userId, query = {}) {
  const filter = { userId };
  if (query.applicationId) {
    filter.applicationId = query.applicationId;
  }

  return Interview.find(filter)
    .populate('applicationId', 'company jobTitle status')
    .sort({ scheduledAt: 1 });
}

/**
 * Creates an interview after verifying that the referenced application belongs to the user.
 */
async function createInterview(userId, payload) {
  const application = await Application.findOne({
    _id: payload.applicationId,
    userId,
  });

  if (!application) {
    throw new AppError(
      'Application not found or access denied',
      404,
      'APPLICATION_NOT_FOUND'
    );
  }

  const interview = await Interview.create({
    userId,
    applicationId: application._id,
    round: payload.round,
    scheduledAt: payload.scheduledAt,
    meetingLink: payload.meetingLink,
    interviewer: payload.interviewer,
    notes: payload.notes,
    outcome: payload.outcome,
  });

  return interview;
}

/**
 * Updates an interview owned by the authenticated user.
 */
async function updateInterview(userId, interviewId, payload) {
  const interview = await Interview.findOne({ _id: interviewId, userId });
  if (!interview) {
    throw new AppError('Interview not found', 404, 'INTERVIEW_NOT_FOUND');
  }

  for (const field of ALLOWED_UPDATE_FIELDS) {
    if (payload[field] !== undefined) {
      interview[field] = payload[field];
    }
  }

  await interview.save();
  return interview;
}

/**
 * Deletes an interview owned by the authenticated user.
 */
async function deleteInterview(userId, interviewId) {
  const interview = await Interview.findOneAndDelete({ _id: interviewId, userId });
  if (!interview) {
    throw new AppError('Interview not found', 404, 'INTERVIEW_NOT_FOUND');
  }
  return interview;
}

module.exports = {
  getInterviews,
  createInterview,
  updateInterview,
  deleteInterview,
};
