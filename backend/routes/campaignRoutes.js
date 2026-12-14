const express = require("express");
const router = express.Router();
const {
    createCampaign, getApprovedCampaigns, getMyCampaigns, updateCampaign, deleteCampaign
} = require("../controllers/campaignController");
const { protect,authorize } = require("../middleware/authMiddleware");
router.post("/", protect, authorize("patient"), createCampaign);
router.get("/", protect, authorize("donor"), getApprovedCampaigns);
router.get("/my", protect, authorize("patient"), getMyCampaigns);
router.put("/:id", protect, authorize("patient"), updateCampaign);
router.delete("/:id", protect, authorize("patient"), deleteCampaign);

module.exports = router;