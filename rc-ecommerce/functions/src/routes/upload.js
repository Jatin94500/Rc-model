const express = require('express');
const multer = require('multer');
const { storage } = require('../config/firebase');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

const upload = multer({ storage: multer.memoryStorage() });

router.post('/single', requireAuth, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });

    const bucket = storage.bucket();
    const fileName = `uploads/${Date.now()}_${req.file.originalname}`;
    const file = bucket.file(fileName);

    await file.save(req.file.buffer, { metadata: { contentType: req.file.mimetype } });
    const [url] = await file.getSignedUrl({ version: 'v4', action: 'read', expires: Date.now() + 365 * 24 * 60 * 60 * 1000 });

    res.json({ success: true, data: { url, name: req.file.originalname } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error uploading file' });
  }
});

module.exports = router;
