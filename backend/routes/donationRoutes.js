
const express = require("express");
const router = express.Router();
const { createDonation } = require("../controllers/donationController");
const { protect, authorize } = require("../middleware/authMiddleware");
router.post("/", protect, authorize("donor"), createDonation);

module.exports = router;
