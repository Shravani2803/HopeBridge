
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import "./AdminDashboard.css";
function AdminDashboard() {
    const [campaigns, setCampaigns] = useState([]);
    const [balances, setBalances] = useState([]);
    const [bankStatuses, setBankStatuses] = useState([]);
    const [donations, setDonations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [reportsLoading, setReportsLoading] = useState(true);
    const [error, setError] = useState("");
    const [reportsError, setReportsError] = useState("");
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
    const loadReports = async () => {
        setReportsError("");
        try {
            const headers = { Authorization: `Bearer ${token}` };
            const [balancesResponse, bankResponse, donationsResponse] = await Promise.all([
                API.get("/admin/campaigns/balances", { headers }),
                API.get("/admin/bank-verification", { headers }),
                API.get("/donations/admin", { headers })
            ]);
            setBalances(balancesResponse.data.campaigns || []);
            setBankStatuses(bankResponse.data.patients || []);
            setDonations(donationsResponse.data.donations || []);
        } catch (err) {
            setReportsError(err.response?.data?.message || "Unable to load admin reports.");
        } finally {
            setReportsLoading(false);
        }
    };
    useEffect(() => {
        loadCampaigns();
        loadReports();
    }, []);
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
                <p>Manage campaigns and review simulated donation reporting.</p>
                <section className="admin-stats">
                    <div className="admin-stat-card">
                        <h3>Pending Campaigns</h3>
                        <h2>{campaigns.length}</h2>
                    </div>
                    <div className="admin-stat-card">
                        <h3>Approved Campaigns</h3>
                        <h2>{balances.filter((campaign) => campaign.status === "approved").length}</h2>
                    </div>
                    <div className="admin-stat-card">
                        <h3>Rejected Campaigns</h3>
                        <h2>{balances.filter((campaign) => campaign.status === "rejected").length}</h2>
                    </div>
                </section>
                <section className="pending-section admin-report-section">
                    <h2>Simulated Donation Report</h2>
                    <p>All entries are DEMO transactions. They do not represent real money received or transferred.</p>
                    {reportsError && <p className="admin-error" role="alert">{reportsError}</p>}
                    {reportsLoading ? <div className="pending-list">Loading donation reports…</div> : donations.length === 0 ? (
                        <div className="pending-list">No simulated transactions recorded.</div>
                    ) : (
                        <div className="admin-table-wrap">
                            <table className="admin-report-table">
                                <thead>
                                    <tr>
                                        <th>Transaction ID</th>
                                        <th>Campaign</th>
                                        <th>Patient</th>
                                        <th>Donor</th>
                                        <th>Amount</th>
                                        <th>Method</th>
                                        <th>Status</th>
                                        <th>Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {donations.map((donation) => (
                                        <tr key={donation._id}>
                                            <td className="admin-transaction-id">{donation.transactionId}</td>
                                            <td>{donation.campaign?.title || "—"}</td>
                                            <td>{donation.patient?.name || "—"}</td>
                                            <td>{donation.donor?.name || "—"}</td>
                                            <td>₹{(donation.amount || 0).toLocaleString("en-IN")}</td>
                                            <td>{donation.paymentMethod || "UPI - Simulated"}</td>
                                            <td><span className={`admin-status admin-status-${donation.paymentStatus}`}>{donation.paymentStatus}</span></td>
                                            <td>{donation.transactionDate
                                                ? new Date(donation.transactionDate).toLocaleString("en-IN")
                                                : new Date(donation.createdAt).toLocaleString("en-IN")}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
                <section className="pending-section admin-report-section">
                    <h2>Campaign Balances</h2>
                    <p>Balances reflect successful simulated transactions only.</p>
                    {reportsLoading ? <div className="pending-list">Loading campaign balances…</div> : balances.length === 0 ? (
                        <div className="pending-list">No campaigns available.</div>
                    ) : (
                        <div className="admin-balance-grid">
                            {balances.map((campaign) => {
                                const target = campaign.targetAmount || 0;
                                const raised = campaign.raisedAmount || 0;
                                const progress = target > 0 ? Math.min((raised / target) * 100, 100) : 0;
                                return (
                                    <article className="admin-balance-card" key={campaign._id}>
                                        <h3>{campaign.title}</h3>
                                        <p>{campaign.patient?.name || "Unknown patient"} · {campaign.status}</p>
                                        <p>₹{raised.toLocaleString("en-IN")} raised of ₹{target.toLocaleString("en-IN")}</p>
                                        <div className="admin-progress-track" role="progressbar" aria-label={`${campaign.title} funding progress`} aria-valuenow={Math.round(progress)} aria-valuemin="0" aria-valuemax="100">
                                            <div style={{ width: `${progress}%` }} />
                                        </div>
                                        <small>{Math.round(progress)}% · ₹{Math.max(target - raised, 0).toLocaleString("en-IN")} remaining</small>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </section>
                <section className="pending-section admin-report-section">
                    <h2>Patient Bank Format Status</h2>
                    <p>Format validation does not verify account ownership. Account numbers are not shown here.</p>
                    {reportsLoading ? <div className="pending-list">Loading patient status…</div> : bankStatuses.length === 0 ? (
                        <div className="pending-list">No patient accounts available.</div>
                    ) : (
                        <div className="admin-table-wrap">
                            <table className="admin-report-table">
                                <thead>
                                    <tr><th>Patient</th><th>Email</th><th>Bank detail status</th><th>Meaning</th></tr>
                                </thead>
                                <tbody>
                                    {bankStatuses.map((record) => (
                                        <tr key={record.patient.id}>
                                            <td>{record.patient.name}</td>
                                            <td>{record.patient.email}</td>
                                            <td><span className={`admin-status admin-status-${record.verificationStatus}`}>{record.verificationStatus.replaceAll("_", " ")}</span></td>
                                            <td>{record.verificationMessage}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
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
