const { storage } = require('../config/firebase');

async function uploadSingle(req, res) {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });

    const bucket = storage.bucket();
    const fileName = `uploads/${Date.now()}_${req.file.originalname}`;
    const file = bucket.file(fileName);

    await file.save(req.file.buffer, { metadata: { contentType: req.file.mimetype } });
    const [url] = await file.getSignedUrl({ 
      version: 'v4', 
      action: 'read', 
      expires: Date.now() + 365 * 24 * 60 * 60 * 1000 
    });

    res.json({ success: true, data: { url, name: req.file.originalname } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error uploading file' });
  }
}

async function uploadMultiple(req, res) {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'No files uploaded' });
    }

    const bucket = storage.bucket();
    const uploadPromises = req.files.map(async (file) => {
      const fileName = `uploads/${Date.now()}_${file.originalname}`;
      const fileRef = bucket.file(fileName);
      await fileRef.save(file.buffer, { metadata: { contentType: file.mimetype } });
      const [url] = await fileRef.getSignedUrl({ 
        version: 'v4', 
        action: 'read', 
        expires: Date.now() + 365 * 24 * 60 * 60 * 1000 
      });
      return { url, name: file.originalname };
    });

    const urls = await Promise.all(uploadPromises);
    res.json({ success: true, data: urls });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error uploading files' });
  }
}

module.exports = { uploadSingle, uploadMultiple };
