const { param } = require('express-validator');
const { INTEGRATION_PROVIDERS } = require('../utils/constants');

const providerParamValidator = [
  param('provider')
    .trim()
    .toUpperCase()
    .isIn(INTEGRATION_PROVIDERS)
    .withMessage(`Provider must be one of: ${INTEGRATION_PROVIDERS.join(', ')}`),
];

const integrationIdParamValidator = [
  param('id').isMongoId().withMessage('Invalid integration ID format'),
];

const syncIntegrationIdParamValidator = [
  param('integrationId').isMongoId().withMessage('Invalid integration ID format'),
];

module.exports = {
  providerParamValidator,
  integrationIdParamValidator,
  syncIntegrationIdParamValidator,
};
