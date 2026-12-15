const express = require("express");
const { getMyBankDetails, saveMyBankDetails } = require("../controllers/bankController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/me", protect, authorize("patient"), getMyBankDetails);
router.put("/me", protect, authorize("patient"), saveMyBankDetails);

module.exports = router;
