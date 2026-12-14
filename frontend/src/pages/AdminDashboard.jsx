
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import "./AdminDashboard.css";
function AdminDashboard() {
    const [campaigns, setCampaigns] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [processingId, setProcessingId] = useState("");
    const token = localStorage.getItem("token");
    const loadCampaigns = async () => {
        try {
            const response = await API.get("/admin/campaigns/pending", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            const data = response.data;
            setCampaigns(
                Array.isArray(data) ? data : data.campaigns || []
            );
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load pending campaigns.");
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {loadCampaigns();}, []);
    const handleAction = async (campaignId, action) => {
        setError("");
        setMessage("");
        setProcessingId(campaignId);
        try {
            await API.put(`/admin/campaigns/${campaignId}/${action}`,{},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            setMessage(
                action === "approve"
                    ? "Campaign approved successfully!"
                    : "Campaign rejected successfully!"
            );
            await loadCampaigns();
        } catch (err) {
            setError(err.response?.data?.message ||"Unable to update campaign status.");
        } finally {
            setProcessingId("");
        }
    };

    return (
        <div className="admin-dashboard">
            <nav className="admin-nav">
                <Link to="/" className="admin-logo">
                    Hope<span>Bridge</span>
                </Link>
                <div>
                    <span>Admin Panel</span>
                    <button onClick={() => {
                        localStorage.removeItem("token");
                        localStorage.removeItem("user");
                        window.location.href = "/";
                    }}>
                        Logout
                    </button>
                </div>
            </nav>
            <main className="admin-content">
                <h1>Admin Dashboard</h1>
                <p>Manage and review fundraising campaigns.</p>
                <section className="admin-stats">
                    <div className="admin-stat-card">
                        <h3>Pending Campaigns</h3>
                        <h2>{campaigns.length}</h2>
                    </div>
                    <div className="admin-stat-card">
                        <h3>Approved Campaigns</h3>
                        <h2>—</h2>
                    </div>
                    <div className="admin-stat-card">
                        <h3>Rejected Campaigns</h3>
                        <h2>—</h2>
                    </div>
                </section>
                <section className="pending-section">
                    <h2>Campaign Approval Requests</h2>
                    <p>Review campaigns submitted by patients.</p>
                    {message && (
                        <p style={{ color: "green" }}>{message}</p>
                    )}
                    {error && (<p style={{ color: "red" }}>{error}</p> )}
                    {loading ? (<div className="pending-list">
                            Loading campaigns...
                        </div>
                    ) : campaigns.length === 0 ? (
                        <div className="pending-list">
                            No pending campaigns at the moment.
                        </div>
                    ) : (
                        campaigns.map((campaign) => (
                            <div className="admin-stat-card" key={campaign._id}>
                                <h2>{campaign.title}</h2>
                                <p><strong>Category:</strong> {campaign.category}</p>
                                <p><strong>Description:</strong> {campaign.description} </p>
                                <p><strong>Target:</strong> ₹{campaign.targetAmount.toLocaleString("en-IN")} </p>
                                <p><strong>Submitted by:</strong>{" "}{campaign.patient?.name || "Unknown"}</p>
                                <p><strong>Email:</strong>{" "}{campaign.patient?.email || "Not available"} </p>
                                {campaign.image && (
                                    <img
                                        src={campaign.image}
                                        alt={campaign.title}
                                        style={{
                                            width: "100%",
                                            maxWidth: "300px",
                                            maxHeight: "200px",
                                            objectFit: "cover",
                                            borderRadius: "8px"
                                        }}
                                    />
                                )}
                                <div style={{
                                    display: "flex",
                                    gap: "12px",
                                    marginTop: "15px"
                                }}>
                                    <button
                                        onClick={() =>
                                            handleAction(campaign._id, "approve")
                                        }
                                        disabled={processingId === campaign._id} >
                                        Approve
                                    </button>
                                    <button onClick={() =>handleAction(campaign._id, "reject")}disabled={processingId === campaign._id}>
                                        Reject
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </section>
            </main>
        </div>
    );
}

export default AdminDashboard;
