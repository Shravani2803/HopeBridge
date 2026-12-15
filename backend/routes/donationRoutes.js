
const express = require("express");
const router = express.Router();
const {
    createDonation,
    confirmDonation,
    cancelDonation,
    getMyDonations,
    getReceivedDonations,
    getAdminDonations
} = require("../controllers/donationController");
const { protect, authorize } = require("../middleware/authMiddleware");
router.get("/mine", protect, authorize("donor"), getMyDonations);
router.get("/received", protect, authorize("patient"), getReceivedDonations);
router.get("/admin", protect, authorize("admin"), getAdminDonations);
router.post("/", protect, authorize("donor"), createDonation);
router.post("/:id/confirm", protect, authorize("donor"), confirmDonation);
router.post("/:id/cancel", protect, authorize("donor"), cancelDonation);

module.exports = router;
