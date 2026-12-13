const express = require('express');
const applicationController = require('../controllers/applicationController');
const { authenticate } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');
const {
  idParamValidator,
  createApplicationValidator,
  updateApplicationValidator,
  listApplicationsValidator,
} = require('../validators/applicationValidator');

const router = express.Router();

router.use(authenticate);

router.get('/stats', applicationController.getApplicationStats);
router.get('/', listApplicationsValidator, validateRequest, applicationController.getApplications);
router.post('/', createApplicationValidator, validateRequest, applicationController.createApplication);
router.get('/:id', idParamValidator, validateRequest, applicationController.getApplicationById);
router.patch('/:id', updateApplicationValidator, validateRequest, applicationController.updateApplication);
router.delete('/:id', idParamValidator, validateRequest, applicationController.deleteApplication);

module.exports = router;
