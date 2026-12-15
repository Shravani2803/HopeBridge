const PatientBankDetails = require("../models/PatientBankDetails");
const { encryptAccountNumber } = require("../utils/bankEncryption");

const toPublicDetails = (details) => ({
    accountHolderName: details.accountHolderName,
    accountNumber: `••••${details.accountNumberLast4}`,
    ifsc: details.ifsc,
    upiId: details.upiId,
    verificationStatus: details.verificationStatus,
    verificationMessage: "Format valid; bank account ownership has not been verified."
});

const getMyBankDetails = async (req, res) => {
    try {
        const details = await PatientBankDetails.findOne({ patient: req.user._id });
        return res.status(200).json({ bankDetails: details ? toPublicDetails(details) : null });
    } catch (error) {
        return res.status(500).json({ message: "Unable to load bank details" });
    }
};

const saveMyBankDetails = async (req, res) => {
    const {
        accountHolderName,
        accountNumber,
        confirmAccountNumber,
        ifsc,
        upiId
    } = req.body;

    if (!accountHolderName?.trim() || !accountNumber || !confirmAccountNumber || !ifsc || !upiId) {
        return res.status(400).json({ message: "All bank detail fields are required" });
    }
    if (!/^\d{9,18}$/.test(accountNumber)) {
        return res.status(400).json({ message: "Account number must contain 9 to 18 digits" });
    }
    if (accountNumber !== confirmAccountNumber) {
        return res.status(400).json({ message: "Account numbers do not match" });
    }

    const normalizedIfsc = ifsc.trim().toUpperCase();
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(normalizedIfsc)) {
        return res.status(400).json({ message: "IFSC format is invalid" });
    }
    const normalizedUpiId = upiId.trim();
    if (!/^[A-Za-z0-9._-]{2,256}@[A-Za-z][A-Za-z0-9.-]{1,63}$/.test(normalizedUpiId)) {
        return res.status(400).json({ message: "UPI ID format is invalid" });
    }

    try {
        const accountNumberEncrypted = encryptAccountNumber(accountNumber);
        const details = await PatientBankDetails.findOneAndUpdate(
            { patient: req.user._id },
            {
                $set: {
                    accountHolderName: accountHolderName.trim(),
                    accountNumberEncrypted,
                    accountNumberLast4: accountNumber.slice(-4),
                    ifsc: normalizedIfsc,
                    upiId: normalizedUpiId,
                    verificationStatus: "format_valid"
                }
            },
            { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
        );

        return res.status(200).json({
            message: "Bank details saved. Format is valid; account ownership is not verified.",
            bankDetails: toPublicDetails(details)
        });
    } catch (error) {
        if (error.message.startsWith("BANK_DETAILS_ENCRYPTION_KEY")) {
            return res.status(500).json({ message: "Bank detail encryption is not configured on the server" });
        }
        return res.status(500).json({ message: "Unable to save bank details" });
    }
};

module.exports = { getMyBankDetails, saveMyBankDetails };
