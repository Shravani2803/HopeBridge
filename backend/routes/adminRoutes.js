
const express = require("express");
const router = express.Router();
const {
    getPendingCampaigns,
    approveCampaign,
    rejectCampaign
} = require("../controllers/adminController");

const { protect, authorize } = require("../middleware/authMiddleware");
router.get("/campaigns/pending", protect, authorize("admin"), getPendingCampaigns);
router.put("/campaigns/:id/approve", protect, authorize("admin"), approveCampaign);
router.put("/campaigns/:id/reject", protect, authorize("admin"), rejectCampaign);

module.exports = router;
