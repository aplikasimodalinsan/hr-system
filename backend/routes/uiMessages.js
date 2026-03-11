const express = require('express');
const router = express.Router();
const uiMessageController = require('../controllers/uiMessageController');
const auth = require('../middleware/auth');
const rbac = require('../middleware/rbac');

router.get('/', auth, uiMessageController.getAll);
router.put('/', auth, rbac('admin'), uiMessageController.update);

module.exports = router;
