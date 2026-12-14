
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import "./DonorDashboard.css";

function DonorDashboard() {
    const [campaigns, setCampaigns] = useState([]);
    const [amounts, setAmounts] = useState({});
    const [loading, setLoading] = useState(true);
    const [donatingId, setDonatingId] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const token = localStorage.getItem("token");
    const loadCampaigns = async () => {
        try {
            const response = await API.get("/campaigns", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            const data = response.data;
            setCampaigns(
                Array.isArray(data) ? data : data.campaigns || []
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load campaigns."
            );
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        loadCampaigns();
    }, []);
    const handleAmountChange = (campaignId, value) => {
        setAmounts({ ...amounts, [campaignId]: value });
    };

    const handleDonate = async (campaignId) => {
        setMessage("");
        setError("");
        const amount = Number(amounts[campaignId]);
        if (!amount || amount <= 0) {
            setError("Please enter a valid donation amount.");
            return;
        }
        setDonatingId(campaignId);
        try {
            await API.post(
                "/donations", {campaignId,amount},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setMessage("Donation completed successfully!");
            setAmounts({ ...amounts,[campaignId]: "" });
            await loadCampaigns();
        } catch (err) {
            setError(
                err.response?.data?.message ||"Donation failed. Please try again." );
        } finally {
            setDonatingId("");
        }
    };
    const totalGoal = campaigns.reduce(
        (total, campaign) => total + (campaign.targetAmount || 0), 0);
    return (
        <div className="donor-dashboard">
            <nav className="dashboard-nav">
                <Link to="/" className="dashboard-logo">
                    Hope<span>Bridge</span>
                </Link>
  <div>
    <span>Donor Dashboard</span>
      <button onClick={() => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/"; }}>
        Logout
         </button>
   </div>
</nav>
            <main className="donor-content">
                <h1>Make a Difference Today</h1>
                <p>Explore campaigns and support people who need help.</p>
                <section className="donor-stats">
                    <div className="donor-stat-card">
                        <h3>Available Campaigns</h3>
                        <h2>{campaigns.length}</h2>
                    </div>
                    <div className="donor-stat-card">
                        <h3>Total Fundraising Goals</h3>
                        <h2>₹{totalGoal.toLocaleString("en-IN")}</h2>
                    </div>
                </section>
                <section className="available-campaigns">
                    <h2>Explore Campaigns</h2>
                    <p>Browse verified campaigns approved by HopeBridge.</p>
                    {message && (<p style={{ color: "green" }}>{message}</p> )}

                    {error && (<p style={{ color: "red" }}>{error}</p> )}

                    {loading ? (
                        <p>Loading campaigns...</p>
                    ) : campaigns.length === 0 ? (
                        <div className="campaign-list">
                            No approved campaigns available yet.
                        </div>
                    ) : (
                        campaigns.map((campaign) => {
                            const percentage = campaign.targetAmount > 0
                                ? Math.min(
                                    (campaign.raisedAmount / campaign.targetAmount) * 100,100): 0;
                            const remaining = Math.max(
                                campaign.targetAmount - campaign.raisedAmount,0);
                            return (
                                <div className="donor-stat-card" key={campaign._id}>
                                    <h2>{campaign.title}</h2>
                                    <p>Category: {campaign.category}</p>
                                    <p>{campaign.description}</p>
                                    {campaign.image && (
                                        <img
                                            src={campaign.image}
                                            alt={campaign.title}
                                            style={{
                                                width: "100%",
                                                maxHeight: "220px",
                                                objectFit: "cover",
                                                borderRadius: "8px"
                                            }}
                                        />
                                    )}
                                    <p> Raised: ₹{(campaign.raisedAmount || 0).toLocaleString("en-IN")}</p>
                                    <p>Target: ₹{campaign.targetAmount.toLocaleString("en-IN")}</p>
                                    <p> Remaining: ₹{remaining.toLocaleString("en-IN")} </p>
                                    <div style={{
                                        background: "#e0e8e2",
                                        height: "10px",
                                        borderRadius: "10px",
                                        overflow: "hidden"
                                    }}>
                                        <div style={{
                                            width: `${percentage}%`,
                                            background: "#347b50",
                                            height: "100%"
                                        }} />
                                    </div>
                                    <p>{Math.round(percentage)}% funded</p>
                                    <p>Donors: {campaign.donorCount || 0}</p>
                                    <input
                                        type="number"
                                        min="1"
                                        max={remaining}
                                        placeholder="Enter donation amount (₹)"
                                        value={amounts[campaign._id] || ""}
                                        onChange={(e) =>
                                            handleAmountChange(
                                                campaign._id,
                                                e.target.value
                                            )
                                        }
                                        disabled={remaining === 0}
                                    />
                                    <button
                                        onClick={() => handleDonate(campaign._id)}
                                        disabled={donatingId === campaign._id || remaining === 0 }>
                                        {remaining === 0? "Goal Reached" : donatingId === campaign._id? "Processing..." : "Donate Now"}
                                    </button>
                                </div>
                            );
                        })
                    )}
                </section>
            </main>
        </div>
    );
}

export default DonorDashboard;
