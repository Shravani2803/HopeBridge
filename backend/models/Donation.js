const mongoose = require("mongoose");

const donationSchema = new mongoose.Schema({
    campaign: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Campaign",
        required: true
    },
    donor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    patient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    amount: {
        type: Number,
        required: true,
        min: 1
    },
    idempotencyKey: {
        type: String,
        required: true,
        select: false
    },
    paymentMethod: {
        type: String,
        enum: ["UPI - Simulated"],
        default: "UPI - Simulated",
        required: true
    },
    paymentStatus: {
        type: String,
        enum: ["pending", "completed", "failed", "cancelled"],
        default: "pending",
        required: true
    },
    transactionId: {
        type: String,
        required: true,
        default: () => `DEMO-${require("crypto").randomUUID()}`
    },
    transactionDate: {
        type: Date,
        default: null
    }
}, { timestamps: true });

donationSchema.index(
    { donor: 1, idempotencyKey: 1 },
    {
        unique: true,
        partialFilterExpression: { idempotencyKey: { $type: "string" } }
    }
);
donationSchema.index(
    { transactionId: 1 },
    {
        unique: true,
        partialFilterExpression: { transactionId: { $gt: "" } }
    }
);

module.exports = mongoose.model("Donation", donationSchema);
