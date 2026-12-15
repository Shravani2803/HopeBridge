
const Campaign = require("../models/Campaign");
const User = require("../models/user");
const PatientBankDetails = require("../models/PatientBankDetails");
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

const getCampaignBalances = async (req, res) => {
    try {
        const campaigns = await Campaign.find({})
            .select("title status targetAmount raisedAmount donorCount patient")
            .populate("patient", "name email")
            .sort({ createdAt: -1 });
        return res.status(200).json({ campaigns });
    } catch (error) {
        return res.status(500).json({ message: "Unable to load campaign balances" });
    }
};

const getPatientBankVerificationStatuses = async (req, res) => {
    try {
        const patients = await User.find({ role: "patient" }).select("name email");
        const bankDetails = await PatientBankDetails.find({
            patient: { $in: patients.map((patient) => patient._id) }
        }).select("patient verificationStatus");
        const statusByPatient = new Map(
            bankDetails.map((details) => [
                details.patient.toString(),
                details.verificationStatus
            ])
        );
        const patientStatuses = patients.map((patient) => ({
            patient: {
                id: patient._id,
                name: patient.name,
                email: patient.email
            },
            verificationStatus: statusByPatient.get(patient._id.toString()) || "not_registered",
            verificationMessage: statusByPatient.has(patient._id.toString())
                ? "Format valid; bank account ownership has not been verified."
                : "Bank details have not been registered."
        }));
        return res.status(200).json({ patients: patientStatuses });
    } catch (error) {
        return res.status(500).json({ message: "Unable to load bank verification statuses" });
    }
};

module.exports = {
    getPendingCampaigns,
    approveCampaign,
    rejectCampaign,
    getCampaignBalances,
    getPatientBankVerificationStatuses
};
