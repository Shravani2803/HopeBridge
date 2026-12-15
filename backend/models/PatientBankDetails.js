const mongoose = require("mongoose");

const patientBankDetailsSchema = new mongoose.Schema({
    patient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true
    },
    accountHolderName: {
        type: String,
        required: true,
        trim: true
    },
    accountNumberEncrypted: {
        type: String,
        required: true,
        select: false
    },
    accountNumberLast4: {
        type: String,
        required: true
    },
    ifsc: {
        type: String,
        required: true,
        uppercase: true,
        trim: true
    },
    upiId: {
        type: String,
        required: true,
        trim: true
    },
    verificationStatus: {
        type: String,
        enum: ["format_valid"],
        default: "format_valid",
        required: true
    }
}, { timestamps: true });

module.exports = mongoose.model("PatientBankDetails", patientBankDetailsSchema);
