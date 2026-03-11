const express = require('express');
const router = express.Router();
const attachmentController = require('../controllers/attachmentController');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/', auth, upload.single('file'), attachmentController.upload);
router.get('/claim/:claimId', auth, attachmentController.getByClaimId);
router.get('/:id/download', auth, attachmentController.download);
router.delete('/:id', auth, attachmentController.delete);

module.exports = router;
