import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import SimulatedPaymentModal from "../components/SimulatedPaymentModal";
import "./DonorDashboard.css";

function DonorDashboard() {
    const [campaigns, setCampaigns] = useState([]);
    const [donations, setDonations] = useState([]);
    const [selectedCampaign, setSelectedCampaign] = useState(null);
    const [initialAmount, setInitialAmount] = useState("");
    const [amounts, setAmounts] = useState({});
    const [loading, setLoading] = useState(true);
    const [historyLoading, setHistoryLoading] = useState(true);
    const [pageError, setPageError] = useState("");
    const [historyError, setHistoryError] = useState("");
    const token = localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}` };

    const loadCampaigns = async () => {
        try {
            const response = await API.get("/campaigns", { headers });
            const data = response.data;
            const available = Array.isArray(data) ? data : data.campaigns || [];
            setCampaigns(available);
            const requestedCampaignId = new URLSearchParams(window.location.search).get("campaign");
            const requestedCampaign = available.find((campaign) => campaign._id === requestedCampaignId);
            if (requestedCampaign) setSelectedCampaign(requestedCampaign);
        } catch (err) {
            setPageError(err.response?.data?.message || "Unable to load campaigns.");
        } finally {
            setLoading(false);
        }
    };

    const loadDonationHistory = async () => {
        try {
            const response = await API.get("/donations/mine", { headers });
            setDonations(response.data.donations || []);
            setHistoryError("");
        } catch (err) {
            setHistoryError(err.response?.data?.message || "Unable to load donation history.");
        } finally {
            setHistoryLoading(false);
        }
    };

    const refreshPaymentData = async () => {
        await Promise.all([loadCampaigns(), loadDonationHistory()]);
    };

    useEffect(() => {
        loadCampaigns();
        loadDonationHistory();
    }, []);

    const openPayment = (campaign) => {
        setInitialAmount(amounts[campaign._id] || "");
        setSelectedCampaign(campaign);
    };
    const totalGoal = campaigns.reduce((total, campaign) => total + (campaign.targetAmount || 0), 0);
    const completedTotal = donations
        .filter((donation) => donation.paymentStatus === "completed")
        .reduce((total, donation) => total + (donation.amount || 0), 0);

    return (
        <div className="donor-dashboard">
            <nav className="dashboard-nav">
                <Link to="/" className="dashboard-logo">Hope<span>Bridge</span></Link>
                <div>
                    <span>Donor Dashboard</span>
                    <button onClick={() => {
                        localStorage.removeItem("token");
                        localStorage.removeItem("user");
                        window.location.href = "/";
                    }}>Logout</button>
                </div>
            </nav>
            <main className="donor-content">
                <h1>Make a Difference Today</h1>
                <p>Explore campaigns and support people who need help.</p>
                <div className="donor-demo-notice">
                    SIMULATED DONATIONS ONLY — this app does not transfer real money or use real UPI credentials.
                </div>
                <section className="donor-stats">
                    <div className="donor-stat-card">
                        <h3>Available Campaigns</h3>
                        <h2>{campaigns.length}</h2>
                    </div>
                    <div className="donor-stat-card">
                        <h3>Total Fundraising Goals</h3>
                        <h2>₹{totalGoal.toLocaleString("en-IN")}</h2>
                    </div>
                    <div className="donor-stat-card">
                        <h3>My Completed Demo Donations</h3>
                        <h2>₹{completedTotal.toLocaleString("en-IN")}</h2>
                    </div>
                </section>
                <section className="available-campaigns">
                    <h2>Explore Campaigns</h2>
                    <p>Browse verified campaigns approved by HopeBridge.</p>
                    {pageError && <p className="donor-error" role="alert">{pageError}</p>}
                    {loading ? <p>Loading campaigns…</p> : campaigns.length === 0 ? (
                        <div className="campaign-list">No approved campaigns available yet.</div>
                    ) : (
                        <div className="donor-campaign-grid">
                            {campaigns.map((campaign) => {
                                const target = campaign.targetAmount || 0;
                                const raised = campaign.raisedAmount || 0;
                                const percentage = target > 0 ? Math.min((raised / target) * 100, 100) : 0;
                                const remaining = Math.max(target - raised, 0);
                                return (
                                    <article className="donor-stat-card donor-campaign-card" key={campaign._id}>
                                        <span className="demo-chip">SIMULATED</span>
                                        <h2>{campaign.title}</h2>
                                        <p>For {campaign.patient?.name || "HopeBridge patient"} · {campaign.category}</p>
                                        <p>{campaign.description}</p>
                                        {campaign.image && (
                                            <img className="donor-campaign-image" src={campaign.image} alt={campaign.title} />
                                        )}
                                        <div className="campaign-balance">
                                            <span>Raised <strong>₹{raised.toLocaleString("en-IN")}</strong></span>
                                            <span>Goal <strong>₹{target.toLocaleString("en-IN")}</strong></span>
                                        </div>
                                        <div
                                            className="donor-progress-track"
                                            role="progressbar"
                                            aria-label={`${campaign.title} simulated funding progress`}
                                            aria-valuenow={Math.round(percentage)}
                                            aria-valuemin="0"
                                            aria-valuemax="100"
                                        >
                                            <div style={{ width: `${percentage}%` }} />
                                        </div>
                                        <p className="donor-progress-caption">{Math.round(percentage)}% funded · ₹{remaining.toLocaleString("en-IN")} remaining</p>
                                        <p>{campaign.donorCount || 0} donor(s)</p>
                                        <label htmlFor={`amount-${campaign._id}`}>Donation amount (₹)</label>
                                        <input
                                            id={`amount-${campaign._id}`}
                                            type="number"
                                            min="1"
                                            max={remaining}
                                            step="1"
                                            placeholder="Enter whole-rupee amount"
                                            value={amounts[campaign._id] || ""}
                                            onChange={(event) => setAmounts({
                                                ...amounts,
                                                [campaign._id]: event.target.value
                                            })}
                                            disabled={remaining === 0}
                                        />
                                        <button
                                            className="donor-donate-button"
                                            type="button"
                                            onClick={() => openPayment(campaign)}
                                            disabled={remaining === 0}
                                        >{remaining === 0 ? "Goal Reached" : "Donate · DEMO"}</button>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </section>
                <section className="available-campaigns donation-history">
                    <h2>Donation History</h2>
                    <p>Every record below is a simulated transaction, not money transferred.</p>
                    {historyError && <p className="donor-error" role="alert">{historyError}</p>}
                    {historyLoading ? <p>Loading donation history…</p> : donations.length === 0 ? (
                        <div className="campaign-list">Your simulated donations will appear here.</div>
                    ) : (
                        <div className="donation-history-list">
                            {donations.map((donation) => (
                                <article className="donation-history-item" key={donation._id}>
                                    <div>
                                        <h3>{donation.campaign?.title || "Campaign"}</h3>
                                        <p>Supporting {donation.patient?.name || "HopeBridge patient"}</p>
                                        <p className="transaction-id">Transaction: {donation.transactionId}</p>
                                        <p>{donation.transactionDate
                                            ? new Date(donation.transactionDate).toLocaleString("en-IN")
                                            : new Date(donation.createdAt).toLocaleString("en-IN")}</p>
                                    </div>
                                    <div className="donation-history-amount">
                                        <strong>₹{donation.amount.toLocaleString("en-IN")}</strong>
                                        <span className={`donation-status status-${donation.paymentStatus}`}>{donation.paymentStatus}</span>
                                        <small>{donation.paymentMethod || "UPI - Simulated"}</small>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </main>
            {selectedCampaign && (
                <SimulatedPaymentModal
                    campaign={selectedCampaign}
                    initialAmount={initialAmount}
                    onClose={() => setSelectedCampaign(null)}
                    onPaymentUpdate={refreshPaymentData}
                />
            )}
        </div>
    );
}

export default DonorDashboard;
