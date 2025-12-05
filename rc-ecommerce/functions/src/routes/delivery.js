const express = require('express');
const router = express.Router();

router.post('/check', async (req, res) => {
  try {
    const { pincode } = req.body;
    
    if (!pincode || pincode.length !== 6) {
      return res.status(400).json({ success: false, message: 'Invalid pincode' });
    }

    // Simulate delivery check (replace with actual API)
    const deliveryData = {
      available: true,
      days: '3-5 days',
      charge: pincode.startsWith('1') || pincode.startsWith('2') ? 0 : 50,
      cod: true
    };

    res.json({ success: true, data: deliveryData });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
