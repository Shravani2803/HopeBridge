
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import "./PatientDashboard.css";

function PatientDashboard() {
    const emptyBankForm = {
        accountHolderName: "",
        accountNumber: "",
        confirmAccountNumber: "",
        ifsc: "",
        upiId: ""
    };
    const [form, setForm] = useState({
        title: "",
        category: "",
        description: "",
        targetAmount: "",
        image: ""
    });
    const [bankForm, setBankForm] = useState(emptyBankForm);
    const [bankDetails, setBankDetails] = useState(null);
    const [bankLoading, setBankLoading] = useState(true);
    const [bankSaving, setBankSaving] = useState(false);
    const [bankMessage, setBankMessage] = useState("");
    const [bankError, setBankError] = useState("");
    const [receivedDonations, setReceivedDonations] = useState([]);
    const [campaigns, setCampaigns] = useState([]);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const token = localStorage.getItem("token");
    const loadCampaigns = async () => {
        try {
            const response = await API.get("/campaigns/my", {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = response.data;
            setCampaigns( Array.isArray(data) ? data : data.campaigns || []);
        } catch (err) {
            setError(err.response?.data?.message ||"Unable to load your campaigns." );
        } finally {
            setFetching(false);
        }
    };
    const loadBankDetails = async () => {
        try {
            const [bankResponse, donationsResponse] = await Promise.all([
                API.get("/bank-details/me", {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                API.get("/donations/received", {
                    headers: { Authorization: `Bearer ${token}` }
                })
            ]);
            setBankDetails(bankResponse.data.bankDetails);
            setReceivedDonations(donationsResponse.data.donations || []);
        } catch (err) {
            setBankError(err.response?.data?.message || "Unable to load bank details.");
        } finally {
            setBankLoading(false);
        }
    };
    useEffect(() => {
        loadCampaigns();
        loadBankDetails();
    }, []);
    const handleChange = (e) => {
        setForm({...form,[e.target.name]: e.target.value});
    };
    const handleBankChange = (e) => {
        setBankForm({ ...bankForm, [e.target.name]: e.target.value });
    };
    const handleBankSubmit = async (e) => {
        e.preventDefault();
        setBankMessage("");
        setBankError("");
        setBankSaving(true);
        try {
            const response = await API.put("/bank-details/me", bankForm, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setBankDetails(response.data.bankDetails);
            setBankForm(emptyBankForm);
            setBankMessage(response.data.message);
        } catch (err) {
            setBankError(err.response?.data?.message || "Unable to save bank details.");
        } finally {
            setBankSaving(false);
        }
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setError("");
        setLoading(true);
        try {
            await API.post("/campaigns", {...form, targetAmount: Number(form.targetAmount) }, 
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            setMessage("Campaign submitted successfully! Awaiting admin approval.");
            setForm({
                title: "",
                category: "",
                description: "",
                targetAmount: "",
                image: ""
            });
            await loadCampaigns();
        } catch (err) {
            setError(
                err.response?.data?.message ||"Campaign submission failed. Please try again." );
        } finally {
            setLoading(false);
        }
    };
    const totalRaised = campaigns.reduce((total, campaign) => total + (campaign.raisedAmount || 0), 0);
    const totalDonors = campaigns.reduce(
        (total, campaign) => total + (campaign.donorCount || 0),0);
    const totalReceived = receivedDonations.reduce(
        (total, donation) => total + (donation.amount || 0), 0);
    const qrImageUrl = (campaignId) => {
        const demoUrl = `${window.location.origin}/donor/dashboard?campaign=${encodeURIComponent(campaignId)}`;
        return `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=12&data=${encodeURIComponent(demoUrl)}`;
    };
    
    return (
        <div className="patient-dashboard">
            <nav className="dashboard-nav">
                <Link to="/" className="dashboard-logo">
                    Hope<span>Bridge</span>
                </Link>
                <div>
                    <span>Patient Dashboard</span>
                    <button onClick={() => {
                        localStorage.removeItem("token");
                        localStorage.removeItem("user");
                        window.location.href = "/";}}>
                        Logout
                    </button>
                </div>
            </nav>
            <main className="dashboard-content">
                <div className="dashboard-heading">
                    <h1>Welcome to Your Dashboard</h1>
                    <p>Manage your fundraising campaigns here.</p>
                </div>
                <section className="patient-stats">
                    <div className="stat-card">
                        <h3>My Campaigns</h3>
                        <h2>{campaigns.length}</h2>
                    </div>
                    <div className="stat-card">
                        <h3>Amount Raised</h3>
                        <h2>₹{totalRaised.toLocaleString("en-IN")}</h2>
                    </div>
                    <div className="stat-card">
                        <h3>Total Donors</h3>
                        <h2>{totalDonors}</h2>
                    </div>
                </section>
                <section className="bank-details-section">
                    <h2>Patient Bank Details</h2>
                    <p>These details are for HopeBridge demo records only. We never request a UPI PIN, OTP, or banking password.</p>
                    {bankLoading ? <p>Loading bank details…</p> : bankDetails ? (
                        <div className="registered-bank-details">
                            <p><strong>Account holder:</strong> {bankDetails.accountHolderName}</p>
                            <p><strong>Account number:</strong> {bankDetails.accountNumber}</p>
                            <p><strong>IFSC:</strong> {bankDetails.ifsc}</p>
                            <p><strong>UPI ID:</strong> {bankDetails.upiId}</p>
                            <p className="verification-status">
                                Format status: <strong>{bankDetails.verificationStatus === "format_valid" ? "Format valid" : bankDetails.verificationStatus}</strong>
                            </p>
                            <p>{bankDetails.verificationMessage}</p>
                        </div>
                    ) : null}
                    <form className="campaign-form bank-details-form" onSubmit={handleBankSubmit}>
                        <label htmlFor="accountHolderName">Account holder name</label>
                        <input id="accountHolderName" name="accountHolderName" value={bankForm.accountHolderName} onChange={handleBankChange} autoComplete="name" required />
                        <label htmlFor="accountNumber">Bank account number</label>
                        <input id="accountNumber" name="accountNumber" inputMode="numeric" pattern="[0-9]{9,18}" minLength="9" maxLength="18" value={bankForm.accountNumber} onChange={handleBankChange} autoComplete="off" required />
                        <label htmlFor="confirmAccountNumber">Confirm account number</label>
                        <input id="confirmAccountNumber" name="confirmAccountNumber" inputMode="numeric" pattern="[0-9]{9,18}" minLength="9" maxLength="18" value={bankForm.confirmAccountNumber} onChange={handleBankChange} autoComplete="off" required />
                        <label htmlFor="ifsc">IFSC code</label>
                        <input id="ifsc" name="ifsc" value={bankForm.ifsc} onChange={handleBankChange} maxLength="11" autoCapitalize="characters" required />
                        <label htmlFor="upiId">UPI ID (for display)</label>
                        <input id="upiId" name="upiId" value={bankForm.upiId} onChange={handleBankChange} autoComplete="off" required />
                        {bankMessage && <p className="form-success" role="status">{bankMessage}</p>}
                        {bankError && <p className="form-error" role="alert">{bankError}</p>}
                        <button type="submit" disabled={bankSaving}>
                            {bankSaving ? "Saving…" : bankDetails ? "Update Bank Details" : "Register Bank Details"}
                        </button>
                    </form>
                </section>
                <section className="patient-stats">
                    <div className="stat-card">
                        <h3>Total Donations Received (Simulated)</h3>
                        <h2>₹{totalReceived.toLocaleString("en-IN")}</h2>
                    </div>
                    <div className="stat-card">
                        <h3>Donations are DEMO only</h3>
                        <p>No money is transferred or received.</p>
                    </div>
                </section>
                <section className="campaign-form-section">
                    <h2>Create a Fundraising Campaign</h2>
                    <p>Share your story and let people support your cause.</p>
                    <form className="campaign-form" onSubmit={handleSubmit}>
                        <label>Campaign Title</label>
                        <input
                            type="text"
                            name="title"
                            placeholder="Enter campaign title"
                            value={form.title}
                            onChange={handleChange}
                            required
                        />
                        <label>Category</label>
                        <select name="category"  value={form.category} onChange={handleChange} required>                                                                      
                            <option value="" disabled>Select category</option>
                            <option value="Medical">Medical</option>
                            <option value="Education">Education</option>
                            <option value="Emergency">Emergency</option>
                            <option value="Other">Other</option>
                        </select>
                        <label>Description</label>
                        <textarea name="description" placeholder="Explain why you need support..." rows="5"  value={form.description} onChange={handleChange} required/>
                        <label>Target Amount (₹)</label>
                        <input type="number" name="targetAmount" min="1" placeholder="Enter target amount" value={form.targetAmount} onChange={handleChange} required />
                        <label>Campaign Image URL (optional)</label>
                        <input
                            type="url"
                            name="image"
                            placeholder="Paste an image URL"
                            value={form.image}
                            onChange={handleChange}
                        />
                        {message && <p style={{ color: "green" }}>{message}</p>}
                        {error && <p style={{ color: "red" }}>{error}</p>}
                        <button type="submit" disabled={loading}>
                            {loading ? "Submitting..." : "Submit Campaign"}
                        </button>
                    </form>
                </section>
                <section className="my-campaigns">
                    <h2>My Campaigns</h2>
                    <p>Track your submitted campaigns and their progress.</p>
                    {fetching ? (<p>Loading campaigns...</p>) : campaigns.length === 0 ? (
                        <div className="empty-campaigns">
                            No campaigns submitted yet.
                        </div>
                    ) : (
                        campaigns.map((campaign) => {
                            const percentage = campaign.targetAmount > 0
                                ? Math.min(
                                    (campaign.raisedAmount / campaign.targetAmount) * 100,
                                    100
                                )
                                : 0;

                            return (
                                <div className="stat-card" key={campaign._id}>
                                    <h3>{campaign.title}</h3>
                                    <p>Category: {campaign.category}</p>
                                    <p> Status: <strong>{campaign.status}</strong></p>
                                    <p>Raised: ₹{campaign.raisedAmount.toLocaleString("en-IN")}
                                        {" / "}
                                        ₹{campaign.targetAmount.toLocaleString("en-IN")}
                                    </p>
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
                                    <p>Donors: {campaign.donorCount}</p>
                                    <p>Remaining: ₹{Math.max(campaign.targetAmount - campaign.raisedAmount, 0).toLocaleString("en-IN")}</p>
                                    {campaign.status === "approved" && bankDetails && (
                                        <div className="campaign-demo-qr">
                                            <h4>Share campaign demo link</h4>
                                            <p>DEMO QR — opens HopeBridge only. It cannot initiate a UPI payment.</p>
                                            <img src={qrImageUrl(campaign._id)} alt={`Demo campaign QR for ${campaign.title}`} width="220" height="220" loading="lazy" />
                                            <p>UPI ID (informational): <strong>{bankDetails.upiId}</strong></p>
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    )}
                </section>
            </main>
        </div>
    );
}

export default PatientDashboard;
