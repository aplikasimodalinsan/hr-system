const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settingsController');
const auth = require('../middleware/auth');
const rbac = require('../middleware/rbac');

router.get('/', auth, settingsController.getAll);
router.put('/', auth, rbac('admin'), settingsController.update);

module.exports = router;
