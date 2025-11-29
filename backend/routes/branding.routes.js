const express = require('express');
const router = express.Router();

const controller = require('../controller/controller');
const BrandingSchema = require('../model/branding.model');

// Get branding details
router.get('/', (req, res) => {
    controller.getData(req, res, BrandingSchema);
});

// Create branding
router.post('/', (req, res) => {
    controller.createData(req, res, BrandingSchema);
});

// Update branding
router.put('/:id', (req, res) => {
    controller.updateData(req, res, BrandingSchema);
});

module.exports = router;
