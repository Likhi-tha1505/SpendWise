const express = require('express');
const router = express.Router();
const { getFinancialReport } = require('../controllers/reportController');
const { protect } = require('../middleware/auth');

router.get('/monthly', protect, getFinancialReport);

module.exports = router;
