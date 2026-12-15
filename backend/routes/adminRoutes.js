
const express = require("express");
const router = express.Router();
const {
    getPendingCampaigns,
    approveCampaign,
    rejectCampaign,
    getCampaignBalances,
    getPatientBankVerificationStatuses
} = require("../controllers/adminController");

const { protect, authorize } = require("../middleware/authMiddleware");
router.get("/campaigns/balances", protect, authorize("admin"), getCampaignBalances);
router.get("/bank-verification", protect, authorize("admin"), getPatientBankVerificationStatuses);
router.get("/campaigns/pending", protect, authorize("admin"), getPendingCampaigns);
router.put("/campaigns/:id/approve", protect, authorize("admin"), approveCampaign);
router.put("/campaigns/:id/reject", protect, authorize("admin"), rejectCampaign);

module.exports = router;
