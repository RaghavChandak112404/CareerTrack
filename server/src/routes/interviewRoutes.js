const express = require('express');
const interviewController = require('../controllers/interviewController');
const { authenticate } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');
const {
  interviewIdParamValidator,
  createInterviewValidator,
  updateInterviewValidator,
} = require('../validators/interviewValidator');

const router = express.Router();

router.use(authenticate);

router.get('/', interviewController.getInterviews);
router.post('/', createInterviewValidator, validateRequest, interviewController.createInterview);
router.patch('/:id', updateInterviewValidator, validateRequest, interviewController.updateInterview);
router.delete('/:id', interviewIdParamValidator, validateRequest, interviewController.deleteInterview);

module.exports = router;
