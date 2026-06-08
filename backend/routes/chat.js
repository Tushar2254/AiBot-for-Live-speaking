const router  = require('express').Router();
const multer  = require('multer');
const auth    = require('../middleware/auth');
const {
  sendMessage,
  transcribeVoice,
  speak,
  endSession,
  getSessions,
} = require('../controllers/chatController');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 25 * 1024 * 1024 } });

router.post('/message',    auth, sendMessage);
router.post('/transcribe', auth, upload.single('audio'), transcribeVoice);
router.post('/speak',      auth, speak);
router.post('/end-session',auth, endSession);
router.get('/sessions',    auth, getSessions);

module.exports = router;
