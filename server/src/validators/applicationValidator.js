const { body, param, query } = require('express-validator');
const {
  PLATFORMS,
  JOB_TYPES,
  APPLICATION_STATUSES,
  PRIORITIES,
  APPLICATION_SOURCES,
} = require('../utils/constants');

const idParamValidator = [
  param('id').isMongoId().withMessage('Invalid application ID format'),
];

const createApplicationValidator = [
  body('company')
    .trim()
    .notEmpty()
    .withMessage('Company name is required')
    .isLength({ max: 150 })
    .withMessage('Company name cannot exceed 150 characters'),
  body('jobTitle')
    .trim()
    .notEmpty()
    .withMessage('Job title is required')
    .isLength({ max: 150 })
    .withMessage('Job title cannot exceed 150 characters'),
  body('jobUrl')
    .optional({ values: 'falsy' })
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('jobUrl must be a valid HTTP or HTTPS URL'),
  body('platform')
    .optional()
    .isIn(PLATFORMS)
    .withMessage(`Platform must be one of: ${PLATFORMS.join(', ')}`),
  body('location')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 150 })
    .withMessage('Location cannot exceed 150 characters'),
  body('jobType')
    .optional()
    .isIn(JOB_TYPES)
    .withMessage(`jobType must be one of: ${JOB_TYPES.join(', ')}`),
  body('salary')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 100 })
    .withMessage('Salary cannot exceed 100 characters'),
  body('status')
    .optional()
    .isIn(APPLICATION_STATUSES)
    .withMessage(`Status must be one of: ${APPLICATION_STATUSES.join(', ')}`),
  body('priority')
    .optional()
    .isIn(PRIORITIES)
    .withMessage(`Priority must be one of: ${PRIORITIES.join(', ')}`),
  body('appliedAt')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('appliedAt must be a valid ISO 8601 date'),
  body('notes')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Notes cannot exceed 5000 characters'),
  body('externalApplicationId')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 200 })
    .withMessage('externalApplicationId cannot exceed 200 characters'),
  body('source')
    .optional()
    .isIn(APPLICATION_SOURCES)
    .withMessage(`Source must be one of: ${APPLICATION_SOURCES.join(', ')}`),
];

const updateApplicationValidator = [
  ...idParamValidator,
  body('company')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Company name cannot be empty')
    .isLength({ max: 150 })
    .withMessage('Company name cannot exceed 150 characters'),
  body('jobTitle')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Job title cannot be empty')
    .isLength({ max: 150 })
    .withMessage('Job title cannot exceed 150 characters'),
  body('jobUrl')
    .optional({ values: 'falsy' })
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('jobUrl must be a valid HTTP or HTTPS URL'),
  body('platform')
    .optional()
    .isIn(PLATFORMS)
    .withMessage(`Platform must be one of: ${PLATFORMS.join(', ')}`),
  body('location')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 150 })
    .withMessage('Location cannot exceed 150 characters'),
  body('jobType')
    .optional()
    .isIn(JOB_TYPES)
    .withMessage(`jobType must be one of: ${JOB_TYPES.join(', ')}`),
  body('salary')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 100 })
    .withMessage('Salary cannot exceed 100 characters'),
  body('status')
    .optional()
    .isIn(APPLICATION_STATUSES)
    .withMessage(`Status must be one of: ${APPLICATION_STATUSES.join(', ')}`),
  body('priority')
    .optional()
    .isIn(PRIORITIES)
    .withMessage(`Priority must be one of: ${PRIORITIES.join(', ')}`),
  body('appliedAt')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('appliedAt must be a valid ISO 8601 date'),
  body('notes')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Notes cannot exceed 5000 characters'),
];

const listApplicationsValidator = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('limit must be between 1 and 100'),
  query('status').optional().isIn(APPLICATION_STATUSES).withMessage('Invalid status filter'),
  query('platform').optional().isIn(PLATFORMS).withMessage('Invalid platform filter'),
  query('priority').optional().isIn(PRIORITIES).withMessage('Invalid priority filter'),
  query('jobType').optional().isIn(JOB_TYPES).withMessage('Invalid jobType filter'),
  query('sortBy')
    .optional()
    .isIn(['createdAt', 'appliedAt'])
    .withMessage('sortBy must be createdAt or appliedAt'),
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('sortOrder must be asc or desc'),
];

module.exports = {
  idParamValidator,
  createApplicationValidator,
  updateApplicationValidator,
  listApplicationsValidator,
};
