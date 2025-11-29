// backend/routes/upload.routes.js
const express = require('express');
const router = express.Router();

const upload = require('../services/upload.service');
const uploadController = require('../controller/upload.controller');

// Expect a single file with field name "xyz"
router.post(
  '/',
  upload.single('xyz'),
  uploadController.uploadFile
);

module.exports = router;
