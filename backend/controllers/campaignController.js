
const Campaign = require("../models/Campaign");
const createCampaign = async (req, res) => {
    try {
        const { title, description, category, targetAmount, image } = req.body;
        const campaign = await Campaign.create({
            title,
            description,
            category,
            targetAmount,
            image,
            patient: req.user._id
        });
      res.status(201).json({
            message: "Campaign submitted for approval",
            campaign
        });
    } 
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};
const getApprovedCampaigns = async (req, res) => {
    try {
        const campaigns = await Campaign.find({ status: "approved" })
            .populate("patient", "name");

        res.status(200).json(campaigns);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
const getMyCampaigns = async (req, res) => {
    try {
        const campaigns = await Campaign.find({
            patient: req.user._id
        });

        res.status(200).json(campaigns);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
const updateCampaign = async (req, res) => {
    try {
        const campaign = await Campaign.findById(req.params.id);
        if (!campaign) {
            return res.status(404).json({ message: "Campaign not found" });
        }
        if (campaign.patient.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized" });
        }
        if (campaign.status !== "pending") {
            return res.status(400).json({
                message: "Only pending campaigns can be edited"
            });
        }
        const allowedFields = ["title", "description", "category", "targetAmount", "image"];
        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                campaign[field] = req.body[field];
            }
        });
        await campaign.save();
        res.status(200).json({
            message: "Campaign updated successfully",
            campaign
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
const deleteCampaign = async (req, res) => {
    try {
        const campaign = await Campaign.findById(req.params.id);
        if (!campaign) {
            return res.status(404).json({ message: "Campaign not found" });
        }
        if (campaign.patient.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized" });
        }
        if (campaign.status !== "pending") {
            return res.status(400).json({
                message: "Only pending campaigns can be deleted"
            });
        }
        await campaign.deleteOne();
        res.status(200).json({ message: "Campaign deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
module.exports = {
    createCampaign,
    getApprovedCampaigns,
    getMyCampaigns,
    updateCampaign,
    deleteCampaign
};
