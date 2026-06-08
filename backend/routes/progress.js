const router = require('express').Router();
const auth   = require('../middleware/auth');
const { getProgress } = require('../controllers/progressController');

router.get('/', auth, getProgress);

module.exports = router;
