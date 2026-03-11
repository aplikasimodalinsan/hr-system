const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');
const rbac = require('../middleware/rbac');

router.get('/', auth, rbac('admin'), userController.getAll);
router.get('/supervisors', auth, userController.getSupervisors);
router.get('/subordinates', auth, rbac('supervisor'), userController.getSubordinates);
router.get('/:id', auth, userController.getById);
router.post('/', auth, rbac('admin'), userController.create);
router.put('/:id', auth, rbac('admin'), userController.update);
router.put('/:id/supervisors', auth, rbac('admin'), userController.assignSupervisors);

module.exports = router;
