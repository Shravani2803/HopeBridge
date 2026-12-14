
const Campaign = require("../models/Campaign");
const getPendingCampaigns = async (req, res) => {
    try {
        const campaigns = await Campaign.find({ status: "pending" })
            .populate("patient", "name email");

        res.status(200).json(campaigns);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const approveCampaign = async (req, res) => {
    try {
        const campaign = await Campaign.findById(req.params.id);

        if (!campaign) {
            return res.status(404).json({ message: "Campaign not found" });
        }

        if (campaign.status !== "pending") {
            return res.status(400).json({
                message: "Campaign is not pending approval"
            });
        }

        campaign.status = "approved";
        await campaign.save();

        res.status(200).json({
            message: "Campaign approved successfully",
            campaign
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
const rejectCampaign = async (req, res) => {
    try {
        const campaign = await Campaign.findById(req.params.id);

        if (!campaign) {
            return res.status(404).json({ message: "Campaign not found" });
        }

        if (campaign.status !== "pending") {
            return res.status(400).json({
                message: "Campaign is not pending approval"
            });
        }

        campaign.status = "rejected";
        await campaign.save();

        res.status(200).json({
            message: "Campaign rejected successfully"
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getPendingCampaigns,
    approveCampaign,
    rejectCampaign
};
