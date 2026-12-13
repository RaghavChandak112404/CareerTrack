const { body } = require('express-validator');

const importRecordsValidator = [
  body('records')
    .isArray({ min: 1, max: 200 })
    .withMessage('records must be a non-empty array with at most 200 items'),
];

module.exports = { importRecordsValidator };
