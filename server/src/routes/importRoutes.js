const express = require('express');
const importController = require('../controllers/importController');
const { authenticate } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');
const { importRecordsValidator } = require('../validators/importValidator');

const router = express.Router();

router.use(authenticate);

router.post('/preview', importRecordsValidator, validateRequest, importController.previewImport);
router.post('/confirm', importRecordsValidator, validateRequest, importController.confirmImport);

module.exports = router;
