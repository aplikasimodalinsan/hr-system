const express = require('express');
const router = express.Router();
const otBalanceController = require('../controllers/otBalanceController');
const auth = require('../middleware/auth');

router.get('/my', auth, otBalanceController.getMyBalance);
router.get('/:staffId', auth, otBalanceController.getByStaffId);

module.exports = router;
