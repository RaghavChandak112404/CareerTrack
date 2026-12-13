const express = require('express');
const integrationController = require('../controllers/integrationController');
const { authenticate } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');
const {
  providerParamValidator,
  integrationIdParamValidator,
} = require('../validators/integrationValidator');

const router = express.Router();

router.use(authenticate);

router.get('/', integrationController.listIntegrations);
router.post(
  '/:provider/connect',
  providerParamValidator,
  validateRequest,
  integrationController.connectProvider
);
router.post(
  '/:provider/callback',
  providerParamValidator,
  validateRequest,
  integrationController.handleCallback
);
router.delete(
  '/:id',
  integrationIdParamValidator,
  validateRequest,
  integrationController.disconnectIntegration
);

module.exports = router;
