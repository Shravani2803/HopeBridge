
const Donation = require("../models/Donation");
const Campaign = require("../models/Campaign");

const createDonation = async (req, res) => {
    try {
        const { campaignId, amount } = req.body;
        if (!campaignId || !amount || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
            return res.status(400).json({
                message: "Please provide a valid campaign and donation amount"
            });
        }
        const campaign = await Campaign.findById(campaignId);
        if (!campaign || campaign.status !== "approved") {
            return res.status(404).json({
                message: "Approved campaign not found"
            });
        }
        if (Number(amount) > campaign.targetAmount - campaign.raisedAmount) {
            return res.status(400).json({
                message: "Donation exceeds the remaining campaign target"
            });
        }
        const existingDonation = await Donation.findOne({
            campaign: campaignId,
            donor: req.user._id,
            paymentStatus: "completed"
        });
        const donation = await Donation.create({
            campaign: campaignId,
            donor: req.user._id,
            amount: Number(amount),
            paymentStatus: "completed"
        });
        campaign.raisedAmount += Number(amount);
        if (!existingDonation) {
            campaign.donorCount += 1;
        }
        await campaign.save();
        res.status(201).json({
            message: "Donation recorded successfully (demo mode)",
            donation,
            raisedAmount: campaign.raisedAmount,
            donorCount: campaign.donorCount,
            remainingAmount: campaign.targetAmount - campaign.raisedAmount
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createDonation };
