const express = require('express');
const router = express.Router();
const batchController = require('../controllers/batchController');
const auth = require('../middleware/auth');
const rbac = require('../middleware/rbac');

router.post('/submit', auth, batchController.submit);
router.get('/my', auth, batchController.getMyBatches);
router.get('/pending', auth, rbac('supervisor'), batchController.getPending);
router.get('/:batchId', auth, batchController.getById);
router.put('/:batchId/approve', auth, rbac('supervisor'), batchController.approve);
router.put('/:batchId/reject', auth, rbac('supervisor'), batchController.reject);

module.exports = router;
