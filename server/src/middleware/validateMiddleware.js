const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

/**
 * Checks express-validator results and forwards a structured 400 error if invalid.
 */
function validateRequest(req, _res, next) {
  const errors = validationResult(req);
  if (errors.isEmpty()) {
    return next();
  }

  const details = errors.array().map((err) => ({
    field: err.path || err.param,
    message: err.msg,
  }));

  return next(new AppError('Validation failed', 400, 'VALIDATION_ERROR', details));
}

module.exports = validateRequest;
