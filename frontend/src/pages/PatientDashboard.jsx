
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import "./PatientDashboard.css";

function PatientDashboard() {
    const [form, setForm] = useState({
        title: "",
        category: "",
        description: "",
        targetAmount: "",
        image: ""
    });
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
    useEffect(() => {loadCampaigns();}, []);
    const handleChange = (e) => {
        setForm({...form,[e.target.name]: e.target.value});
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
