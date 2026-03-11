const express = require('express');
const router = express.Router();
const claimController = require('../controllers/claimController');
const auth = require('../middleware/auth');

router.post('/', auth, claimController.create);
router.get('/drafts', auth, claimController.getMyDrafts);
router.get('/my', auth, claimController.getMyClaims);
router.get('/:id', auth, claimController.getById);
router.put('/:id', auth, claimController.update);
router.delete('/:id', auth, claimController.delete);
router.post('/:id/cancel', auth, claimController.cancel);
router.post('/:id/copy', auth, claimController.copy);

module.exports = router;
