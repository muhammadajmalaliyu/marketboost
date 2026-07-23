import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../utils/api";
import { useAuth } from "../../context/AuthContext";
import { Btn, Input, Select, Card } from "../../components/shared/UI";

export default function RegisterPage() {
  const nav = useNavigate();
  const { loginTrader } = useAuth();
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    address: "",
    market: "",
    tradeType: "",
    pin: "",
    confirmPin: "",
    amount: "20000",
    ninBvn: "",
    idType: "NIN",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = "Full name is required";
    if (!form.phone.trim() || form.phone.length < 10)
      e.phone = "Enter a valid phone number";
    if (!form.ninBvn.trim()) e.ninBvn = `${form.idType} number is required`;
    if (form.idType === "NIN" && form.ninBvn.length !== 11)
      e.ninBvn = "NIN must be 11 digits";
    if (form.idType === "BVN" && form.ninBvn.length !== 11)
      e.ninBvn = "BVN must be 11 digits";
    if (!form.pin || form.pin.length !== 4 || !/^\d{4}$/.test(form.pin))
      e.pin = "PIN must be exactly 4 digits";
    if (form.pin !== form.confirmPin) e.confirmPin = "PINs do not match";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await api.post("/auth/trader/register", {
        fullName: form.fullName,
        phone: form.phone,
        address: form.address,
        market: form.market,
        tradeType: form.tradeType,
        pin: form.pin,
        ninBvn: form.ninBvn,
        idType: form.idType,
      });
      loginTrader(res.data.token, res.data.trader);
      toast.success("Registration successful! 🎉");
      nav("/my-account");
    } catch (err) {
      toast.error(err.response?.data?.error || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#F4FAF6" }}>
      <header
        style={{
          background: "#0F1C14",
          padding: "14px 20px",
          display: "flex",
          alignItems: "center",
          gap: 14,
        }}
      >
        <button
          onClick={() => nav("/")}
          style={{
            background: "none",
            border: "none",
            color: "#7AAA8A",
            fontSize: "1.2rem",
            cursor: "pointer",
          }}
        >
          ←
        </button>
        <div
          style={{
            fontFamily: "Sora,sans-serif",
            fontWeight: 700,
            fontSize: "1.1rem",
            color: "#fff",
          }}
        >
          Market<span style={{ color: "#D4A017" }}>Boost</span>
        </div>
      </header>

      <div style={{ padding: 16 }}>
        <div style={{ marginBottom: 20 }}>
          <h1
            style={{
              fontFamily: "Sora,sans-serif",
              fontSize: "1.4rem",
              fontWeight: 700,
              marginBottom: 6,
            }}
          >
            Register Your Interest
          </h1>
          <p style={{ color: "#7A8C82", fontSize: "0.85rem" }}>
            Fill in your details. Our team will review and activate your account
            within 24 hours.
          </p>
        </div>

        <Card>
          <div
            style={{
              fontFamily: "Sora,sans-serif",
              fontSize: "0.78rem",
              fontWeight: 600,
              color: "#7A8C82",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
              marginBottom: 14,
            }}
          >
            Personal Details
          </div>
          <Input
            label="Full Name *"
            placeholder="e.g. Iya Tunde"
            value={form.fullName}
            onChange={(e) => set("fullName", e.target.value)}
            error={errors.fullName}
          />
          <Input
            label="Phone Number *"
            type="tel"
            placeholder="08012345678"
            value={form.phone}
            onChange={(e) => set("phone", e.target.value)}
            error={errors.phone}
          />
          <Input
            label="Home Address"
            placeholder="e.g. No 5 Ijoko Road, Sango"
            value={form.address}
            onChange={(e) => set("address", e.target.value)}
          />
          <Input
            label="Market / Trading Location"
            placeholder="e.g. Sango Market, Stall B12"
            value={form.market}
            onChange={(e) => set("market", e.target.value)}
          />
          <Input
            label="What Do You Sell?"
            placeholder="e.g. Tomatoes, Peppers, Onions"
            value={form.tradeType}
            onChange={(e) => set("tradeType", e.target.value)}
          />
        </Card>

        <Card>
          <div
            style={{
              fontFamily: "Sora,sans-serif",
              fontSize: "0.78rem",
              fontWeight: 600,
              color: "#7A8C82",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
              marginBottom: 14,
            }}
          >
            Identity Verification
          </div>
          <Select
            label="ID Type *"
            value={form.idType}
            onChange={(e) => set("idType", e.target.value)}
          >
            <option value="NIN">NIN — National Identification Number</option>
            <option value="BVN">BVN — Bank Verification Number</option>
          </Select>
          <Input
            label={`${form.idType} Number *`}
            type="number"
            placeholder={
              form.idType === "NIN"
                ? "Enter your 11-digit NIN"
                : "Enter your 11-digit BVN"
            }
            value={form.ninBvn}
            onChange={(e) => set("ninBvn", e.target.value)}
            error={errors.ninBvn}
          />
          <div
            style={{
              background: "#E6F5ED",
              borderRadius: 8,
              padding: 12,
              fontSize: "0.78rem",
              color: "#1A7A4A",
              lineHeight: 1.5,
            }}
          >
            🔒 Your {form.idType} is used for identity verification only. It is
            stored securely and never shared with third parties.
          </div>
        </Card>

        <Card>
          <div
            style={{
              fontFamily: "Sora,sans-serif",
              fontSize: "0.78rem",
              fontWeight: 600,
              color: "#7A8C82",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
              marginBottom: 6,
            }}
          >
            Loan Preference
          </div>
          <Select
            label="Preferred Loan Amount"
            value={form.amount}
            onChange={(e) => set("amount", e.target.value)}
          >
            <option value="20000">₦20,000 — Standard (repay ₦25,000)</option>
            <option value="10000">₦10,000 — Starter (repay ₦12,500)</option>
            <option value="30000">₦40,000 — Large (repay ₦50,000)</option>
          </Select>
          <div
            style={{
              background: "#E6F5ED",
              borderRadius: 8,
              padding: 12,
              fontSize: "0.8rem",
              color: "#1A7A4A",
            }}
          >
            💡 Daily repayment = ₦1,000 per day after your sales
          </div>
        </Card>

        <Card>
          <div
            style={{
              fontFamily: "Sora,sans-serif",
              fontSize: "0.78rem",
              fontWeight: 600,
              color: "#7A8C82",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
              marginBottom: 6,
            }}
          >
            Set Your Secret PIN
          </div>
          <p
            style={{ fontSize: "0.78rem", color: "#7A8C82", marginBottom: 14 }}
          >
            You'll use this 4-digit PIN to sign in to your account. Keep it
            private.
          </p>
          <Input
            label="Create a 4-digit PIN *"
            type="password"
            inputMode="numeric"
            maxLength={4}
            placeholder="••••"
            value={form.pin}
            onChange={(e) => set("pin", e.target.value)}
            error={errors.pin}
          />
          <Input
            label="Confirm PIN *"
            type="password"
            inputMode="numeric"
            maxLength={4}
            placeholder="••••"
            value={form.confirmPin}
            onChange={(e) => set("confirmPin", e.target.value)}
            error={errors.confirmPin}
          />
        </Card>

        <Btn full onClick={submit} disabled={loading}>
          {loading ? "Submitting..." : "✅ Submit Registration"}
        </Btn>

        <p
          style={{
            textAlign: "center",
            fontSize: "0.8rem",
            color: "#7A8C82",
            marginTop: 16,
          }}
        >
          Already registered?{" "}
          <span
            style={{ color: "#1A7A4A", fontWeight: 600, cursor: "pointer" }}
            onClick={() => nav("/login")}
          >
            Sign in here
          </span>
        </p>
      </div>
    </div>
  );
}
