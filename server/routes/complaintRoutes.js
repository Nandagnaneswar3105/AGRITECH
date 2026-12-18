const express = require('express');
const router = express.Router();
const complaintController = require('../controllers/complaintController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.post('/', protect, upload.single('supportingImage'), complaintController.createComplaint);
router.get('/mine', protect, complaintController.getMyComplaints);

module.exports = router;
