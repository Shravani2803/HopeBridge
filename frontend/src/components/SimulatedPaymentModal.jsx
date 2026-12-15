import React, { useState } from "react";
import API from "../services/api";

function SimulatedPaymentModal({ campaign, initialAmount, onClose, onPaymentUpdate }) {
    const [amount, setAmount] = useState(initialAmount || "");
    const [dummyPin, setDummyPin] = useState("");
    const [step, setStep] = useState("amount");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [resultMessage, setResultMessage] = useState("");
    const token = localStorage.getItem("token");
    const patientName = campaign.patient?.name || "HopeBridge patient";

    const headers = { Authorization: `Bearer ${token}` };
    const submitPayment = async () => {
        setError("");
        if (!/^\d{4}$/.test(dummyPin)) {
            setError("Enter any 4 digits as a demo PIN. Do not enter a real UPI PIN.");
            return;
        }

        const numericAmount = Number(amount);
        const remaining = Math.max(campaign.targetAmount - campaign.raisedAmount, 0);
        if (!Number.isSafeInteger(numericAmount) || numericAmount < 1 || numericAmount > remaining) {
            setError("Enter a whole-rupee amount within the campaign's remaining target.");
            return;
        }

        setBusy(true);
        setStep("processing");
        setDummyPin("");
        try {
            const idempotencyKey = globalThis.crypto?.randomUUID
                ? globalThis.crypto.randomUUID()
                : `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
            const created = await API.post("/donations", {
                campaignId: campaign._id,
                amount: numericAmount,
                idempotencyKey
            }, { headers });
            const donationId = created.data.donation?.id;
            if (!donationId) {
                throw new Error("The demo payment did not return a transaction reference.");
            }

            const response = await API.post(`/donations/${donationId}/confirm`, {}, { headers });
            const status = response.data.donation?.paymentStatus;
            if (status === "completed") {
                setStep("success");
                setResultMessage("Payment Successful — simulated only. No money was transferred.");
            } else if (status === "failed") {
                setStep("failed");
                setResultMessage("Payment Failed — simulated only. Campaign balance was not changed.");
            } else {
                setStep("failed");
                setResultMessage(response.data.message || "The simulated payment did not complete.");
            }
            await onPaymentUpdate();
        } catch (requestError) {
            setStep("error");
            setError(
                requestError.response?.data?.message ||
                requestError.message ||
                "Could not confirm the simulated payment. Check donation history before retrying."
            );
            await onPaymentUpdate();
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="payment-backdrop" role="presentation" onMouseDown={(event) => {
            if (event.target === event.currentTarget && !busy) onClose();
        }}>
            <section className="payment-modal" role="dialog" aria-modal="true" aria-labelledby="payment-title">
                <button className="payment-close" type="button" onClick={onClose} disabled={busy} aria-label="Close payment">
                    ×
                </button>
                <div className="payment-brand"><span className="payment-brand-mark">H</span> HopeBridge <span>DEMO</span></div>
                <div className="payment-demo-banner">SIMULATED TRANSACTION · NO REAL MONEY TRANSFER</div>
                <h2 id="payment-title">Support {patientName}</h2>
                <p className="payment-campaign-title">{campaign.title}</p>
                <p className="payment-campaign-description">{campaign.description}</p>
                <div className="payment-recipient">
                    <span>Campaign balance</span>
                    <strong>₹{(campaign.raisedAmount || 0).toLocaleString("en-IN")} / ₹{campaign.targetAmount.toLocaleString("en-IN")}</strong>
                </div>

                {step === "amount" && (
                    <>
                        <label htmlFor="donation-amount">Donation amount (₹)</label>
                        <input
                            id="donation-amount"
                            type="number"
                            min="1"
                            max={Math.max(campaign.targetAmount - campaign.raisedAmount, 0)}
                            step="1"
                            value={amount}
                            onChange={(event) => setAmount(event.target.value)}
                            autoFocus
                        />
                        {error && <p className="payment-error" role="alert">{error}</p>}
                        <button className="payment-primary" type="button" onClick={() => {
                            setError("");
                            const value = Number(amount);
                            const remaining = campaign.targetAmount - campaign.raisedAmount;
                            if (!Number.isSafeInteger(value) || value <= 0 || value > remaining) {
                                setError("Enter a whole-rupee amount within the remaining campaign target.");
                                return;
                            }
                            setStep("pin");
                        }}>Continue to simulated UPI</button>
                    </>
                )}

                {step === "pin" && (
                    <>
                        <div className="demo-pin-note">
                            Demonstration only. Enter any 4 digits. Never enter your actual UPI PIN, OTP, or banking password.
                        </div>
                        <label htmlFor="demo-pin">Dummy demo PIN</label>
                        <input
                            id="demo-pin"
                            type="password"
                            inputMode="numeric"
                            autoComplete="off"
                            maxLength="4"
                            value={dummyPin}
                            onChange={(event) => setDummyPin(event.target.value.replace(/\D/g, "").slice(0, 4))}
                            aria-describedby="pin-safety-note"
                        />
                        <p id="pin-safety-note" className="payment-safety-note">This value is never sent to the server or stored.</p>
                        {error && <p className="payment-error" role="alert">{error}</p>}
                        <button className="payment-primary" type="button" onClick={submitPayment}>Pay Now · DEMO</button>
                        <button className="payment-secondary" type="button" onClick={() => {
                            setDummyPin("");
                            setError("");
                            setStep("amount");
                        }}>Back</button>
                    </>
                )}

                {step === "processing" && (
                    <div className="payment-processing" role="status">
                        <div className="payment-spinner" />
                        <strong>Processing simulated payment…</strong>
                        <span>Please wait. No real payment is being made.</span>
                    </div>
                )}

                {(step === "success" || step === "failed") && (
                    <div className={`payment-result ${step}`} role="status">
                        <div className="payment-result-icon">{step === "success" ? "✓" : "×"}</div>
                        <h3>{step === "success" ? "Payment Successful" : "Payment Failed"}</h3>
                        <p>{resultMessage}</p>
                        <button className="payment-primary" type="button" onClick={onClose}>Done</button>
                    </div>
                )}

                {step === "error" && (
                    <div className="payment-result failed" role="alert">
                        <h3>Unable to confirm status</h3>
                        <p>{error}</p>
                        <p>Check your donation history before attempting another payment.</p>
                        <button className="payment-primary" type="button" onClick={onClose}>Close</button>
                    </div>
                )}
            </section>
        </div>
    );
}

export default SimulatedPaymentModal;
