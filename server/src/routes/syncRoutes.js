const express = require('express');
const syncController = require('../controllers/syncController');
const { authenticate } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');
const { syncIntegrationIdParamValidator } = require('../validators/integrationValidator');

const router = express.Router();

router.use(authenticate);

router.get('/logs', syncController.getSyncLogs);
router.get('/status', syncController.getSyncStatus);
router.post(
  '/:integrationId/retry',
  syncIntegrationIdParamValidator,
  validateRequest,
  syncController.retrySync
);

module.exports = router;
