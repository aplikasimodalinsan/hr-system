const express = require('express');
const router = express.Router();
const themeController = require('../controllers/themeController');
const auth = require('../middleware/auth');
const rbac = require('../middleware/rbac');

router.get('/', themeController.getAll); // Public - frontend needs this before login
router.put('/', auth, rbac('admin'), themeController.update);

module.exports = router;
