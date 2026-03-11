const express = require('express');
const router = express.Router();
const uiLabelController = require('../controllers/uiLabelController');
const auth = require('../middleware/auth');
const rbac = require('../middleware/rbac');

router.get('/', auth, uiLabelController.getAll);
router.put('/', auth, rbac('admin'), uiLabelController.update);

module.exports = router;
