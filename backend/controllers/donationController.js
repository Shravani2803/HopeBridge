const crypto = require("crypto");
const mongoose = require("mongoose");
const Donation = require("../models/Donation");
const Campaign = require("../models/Campaign");

const serializeDonation = (donation) => ({
    id: donation._id,
    transactionId: donation.transactionId,
    campaign: donation.campaign,
    donor: donation.donor,
    patient: donation.patient,
    amount: donation.amount,
    paymentMethod: donation.paymentMethod,
    paymentStatus: donation.paymentStatus,
    transactionDate: donation.transactionDate
});

const createDonation = async (req, res) => {
    const { campaignId, amount, idempotencyKey } = req.body;
    const numericAmount = Number(amount);

    if (
        !mongoose.isValidObjectId(campaignId) ||
        !Number.isSafeInteger(numericAmount) ||
        numericAmount <= 0 ||
        typeof idempotencyKey !== "string" ||
        !/^[\w-]{16,128}$/.test(idempotencyKey)
    ) {
        return res.status(400).json({
            message: "Provide a valid campaign, whole-rupee amount, and idempotency key"
        });
    }

    try {
        const campaign = await Campaign.findOne({
            _id: campaignId,
            status: "approved"
        }).select("_id patient targetAmount raisedAmount");

        if (!campaign) {
            return res.status(404).json({ message: "Approved campaign not found" });
        }
        if (numericAmount > campaign.targetAmount - campaign.raisedAmount) {
            return res.status(400).json({ message: "Donation exceeds the remaining campaign target" });
        }

        const existing = await Donation.findOne({
            donor: req.user._id,
            idempotencyKey
        });
        if (existing) {
            if (
                existing.campaign.toString() !== campaignId ||
                existing.amount !== numericAmount
            ) {
                return res.status(409).json({
                    message: "Idempotency key was already used for a different donation"
                });
            }
            return res.status(200).json({
                message: "Existing simulated donation returned",
                donation: serializeDonation(existing)
            });
        }

        const [donation] = await Donation.create([{
            campaign: campaign._id,
            donor: req.user._id,
            patient: campaign.patient,
            amount: numericAmount,
            idempotencyKey,
            transactionId: `DEMO-${crypto.randomUUID()}`,
            paymentMethod: "UPI - Simulated",
            paymentStatus: "pending"
        }]);

        return res.status(201).json({
            message: "DEMO payment initialized; no money was transferred",
            donation: serializeDonation(donation)
        });
    } catch (error) {
        if (error.code === 11000) {
            try {
                const existing = await Donation.findOne({
                    donor: req.user._id,
                    idempotencyKey
                });
                if (existing) {
                    return res.status(200).json({
                        message: "Existing simulated donation returned",
                        donation: serializeDonation(existing)
                    });
                }
            } catch (readError) {
                return res.status(500).json({ message: "Unable to retrieve simulated donation" });
            }
        }
        return res.status(500).json({ message: "Unable to initialize simulated donation" });
    }
};

const confirmDonation = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: "Invalid donation ID" });
    }

    const session = await mongoose.startSession();
    let result;

    try {
        await session.withTransaction(async () => {
            const donation = await Donation.findOne({
                _id: req.params.id,
                donor: req.user._id
            }).session(session);

            if (!donation) {
                result = { kind: "not_found" };
                return;
            }
            if (donation.paymentStatus === "completed") {
                result = { kind: "completed", donation };
                return;
            }
            if (donation.paymentStatus !== "pending") {
                result = { kind: "final", donation };
                return;
            }

            // The payment result is generated on the server for this demo.
            if (crypto.randomInt(0, 100) >= 90) {
                donation.paymentStatus = "failed";
                donation.transactionDate = new Date();
                await donation.save({ session });
                result = { kind: "failed", donation };
                return;
            }

            const campaign = await Campaign.findOneAndUpdate(
                {
                    _id: donation.campaign,
                    status: "approved",
                    $expr: {
                        $lte: [
                            { $add: ["$raisedAmount", donation.amount] },
                            "$targetAmount"
                        ]
                    }
                },
                { $inc: { raisedAmount: donation.amount } },
                { new: true, session }
            );

            if (!campaign) {
                donation.paymentStatus = "failed";
                donation.transactionDate = new Date();
                await donation.save({ session });
                result = { kind: "limit", donation };
                return;
            }

            const priorCompletedDonation = await Donation.exists({
                _id: { $ne: donation._id },
                campaign: donation.campaign,
                donor: donation.donor,
                paymentStatus: "completed"
            }).session(session);

            if (!priorCompletedDonation) {
                campaign.donorCount += 1;
                await campaign.save({ session });
            }

            donation.paymentStatus = "completed";
            donation.transactionDate = new Date();
            await donation.save({ session });
            result = { kind: "completed", donation, campaign };
        });

        if (result.kind === "not_found") {
            return res.status(404).json({ message: "Simulated donation not found" });
        }
        if (result.kind === "failed") {
            return res.status(200).json({
                message: "DEMO payment failed; campaign balance was not changed",
                donation: serializeDonation(result.donation)
            });
        }
        if (result.kind === "limit") {
            return res.status(409).json({
                message: "Campaign target was reached before confirmation; no balance was changed",
                donation: serializeDonation(result.donation)
            });
        }
        if (result.kind === "final") {
            return res.status(409).json({
                message: `Donation is already ${result.donation.paymentStatus}`,
                donation: serializeDonation(result.donation)
            });
        }

        const campaign = result.campaign || await Campaign.findById(result.donation.campaign);
        return res.status(200).json({
            message: "DEMO payment successful; no money was transferred",
            donation: serializeDonation(result.donation),
            campaign: campaign ? {
                id: campaign._id,
                raisedAmount: campaign.raisedAmount,
                targetAmount: campaign.targetAmount,
                donorCount: campaign.donorCount,
                remainingAmount: Math.max(campaign.targetAmount - campaign.raisedAmount, 0)
            } : null
        });
    } catch (error) {
        return res.status(500).json({
            message: "Unable to confirm simulated donation. No real payment was attempted."
        });
    } finally {
        await session.endSession();
    }
};

const cancelDonation = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: "Invalid donation ID" });
    }
    try {
        const donation = await Donation.findOneAndUpdate(
            {
                _id: req.params.id,
                donor: req.user._id,
                paymentStatus: "pending"
            },
            { $set: { paymentStatus: "cancelled", transactionDate: new Date() } },
            { new: true }
        );
        if (!donation) {
            return res.status(409).json({ message: "Donation is not pending or was not found" });
        }
        return res.status(200).json({
            message: "DEMO payment cancelled; campaign balance was not changed",
            donation: serializeDonation(donation)
        });
    } catch (error) {
        return res.status(500).json({ message: "Unable to cancel simulated donation" });
    }
};

const getMyDonations = async (req, res) => {
    try {
        const donations = await Donation.find({ donor: req.user._id })
            .select("-idempotencyKey")
            .populate("campaign", "title targetAmount")
            .populate("patient", "name")
            .sort({ createdAt: -1 });
        return res.status(200).json({ donations });
    } catch (error) {
        return res.status(500).json({ message: "Unable to load donation history" });
    }
};

const getReceivedDonations = async (req, res) => {
    try {
        const donations = await Donation.find({
            patient: req.user._id,
            paymentStatus: "completed"
        })
            .select("-idempotencyKey")
            .populate("campaign", "title targetAmount")
            .populate("donor", "name")
            .sort({ transactionDate: -1 });
        return res.status(200).json({ donations });
    } catch (error) {
        return res.status(500).json({ message: "Unable to load received donations" });
    }
};

const getAdminDonations = async (req, res) => {
    try {
        const donations = await Donation.find({})
            .select("-idempotencyKey")
            .populate("campaign", "title targetAmount raisedAmount")
            .populate("donor", "name email")
            .populate("patient", "name email")
            .sort({ createdAt: -1 });
        return res.status(200).json({ donations });
    } catch (error) {
        return res.status(500).json({ message: "Unable to load simulated donation report" });
    }
};

module.exports = {
    createDonation,
    confirmDonation,
    cancelDonation,
    getMyDonations,
    getReceivedDonations,
    getAdminDonations
};
