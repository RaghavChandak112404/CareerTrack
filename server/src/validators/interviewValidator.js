const { body, param } = require('express-validator');
const { INTERVIEW_OUTCOMES } = require('../utils/constants');

const interviewIdParamValidator = [
  param('id').isMongoId().withMessage('Invalid interview ID format'),
];

const createInterviewValidator = [
  body('applicationId')
    .notEmpty()
    .withMessage('applicationId is required')
    .isMongoId()
    .withMessage('Invalid applicationId format'),
  body('round')
    .trim()
    .notEmpty()
    .withMessage('Interview round is required')
    .isLength({ max: 100 })
    .withMessage('Round cannot exceed 100 characters'),
  body('scheduledAt')
    .notEmpty()
    .withMessage('scheduledAt is required')
    .isISO8601()
    .withMessage('scheduledAt must be a valid ISO 8601 date'),
  body('meetingLink')
    .optional({ values: 'falsy' })
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('meetingLink must be a valid HTTP or HTTPS URL'),
  body('interviewer')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 150 })
    .withMessage('Interviewer name cannot exceed 150 characters'),
  body('notes')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 3000 })
    .withMessage('Notes cannot exceed 3000 characters'),
  body('outcome')
    .optional()
    .isIn(INTERVIEW_OUTCOMES)
    .withMessage(`Outcome must be one of: ${INTERVIEW_OUTCOMES.join(', ')}`),
];

const updateInterviewValidator = [
  ...interviewIdParamValidator,
  body('round')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Round cannot be empty')
    .isLength({ max: 100 })
    .withMessage('Round cannot exceed 100 characters'),
  body('scheduledAt')
    .optional()
    .isISO8601()
    .withMessage('scheduledAt must be a valid ISO 8601 date'),
  body('meetingLink')
    .optional({ values: 'falsy' })
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('meetingLink must be a valid HTTP or HTTPS URL'),
  body('interviewer')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 150 })
    .withMessage('Interviewer name cannot exceed 150 characters'),
  body('notes')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 3000 })
    .withMessage('Notes cannot exceed 3000 characters'),
  body('outcome')
    .optional()
    .isIn(INTERVIEW_OUTCOMES)
    .withMessage(`Outcome must be one of: ${INTERVIEW_OUTCOMES.join(', ')}`),
];

module.exports = {
  interviewIdParamValidator,
  createInterviewValidator,
  updateInterviewValidator,
};
