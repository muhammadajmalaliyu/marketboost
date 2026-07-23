import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../utils/api";
import {
  Card,
  CardTitle,
  Badge,
  Btn,
  Input,
  Select,
  ProgressBar,
  Spinner,
  fmt,
} from "../../components/shared/UI";

export default function AdminTraderDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loanForm, setLoanForm] = useState({
    principal: "20000",
    dailyAmount: "1000",
    startDate: today(),
  });
  const [payForm, setPayForm] = useState({
    amount: "1000",
    note: "",
    date: today(),
  });
  const [showLoan, setShowLoan] = useState(false);
  const [saving, setSaving] = useState(false);

  function today() {
    return new Date().toISOString().split("T")[0];
  }

  const load = async () => {
    try {
      const res = await api.get("/admin/traders/" + id);
      setData(res.data);
    } catch {
      toast.error("Failed to load trader");
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [id]);

  const updateStatus = async (status) => {
    try {
      await api.patch("/admin/traders/" + id + "/status", { status });
      toast.success("Status updated to " + status);
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed");
    }
  };

  const createLoan = async () => {
    setSaving(true);
    try {
      await api.post("/admin/loans", { traderId: id, ...loanForm });
      toast.success("Loan created ✓");
      setShowLoan(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed");
    }
    setSaving(false);
  };

  const recordPayment = async (loanId) => {
    if (!payForm.amount) return toast.error("Enter payment amount");
    setSaving(true);
    try {
      await api.post("/admin/loans/" + loanId + "/payment", payForm);
      toast.success("Payment recorded ✓");
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed");
    }
    setSaving(false);
  };

  const deleteTrader = async () => {
    if (
      !window.confirm("Permanently delete this trader? This cannot be undone.")
    )
      return;
    try {
      await api.delete("/admin/traders/" + id);
      toast.success("Trader deleted");
      nav("/admin/traders");
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed");
    }
  };

  if (loading) return <Spinner />;
  if (!data)
    return (
      <div style={{ padding: 20, color: "#C0392B" }}>Trader not found</div>
    );

  const { trader, loans } = data;
  const activeLoan = loans.find((l) => l.status === "active");

  const statusBadge = (s) => {
    if (s === "active") return <Badge color="green">Active</Badge>;
    if (s === "pending") return <Badge color="gold">Pending</Badge>;
    if (s === "suspended") return <Badge color="red">Suspended</Badge>;
  };

  return (
    <>
      <button
        onClick={() => nav("/admin/traders")}
        style={{
          background: "none",
          border: "none",
          color: "#7A8C82",
          fontSize: "0.85rem",
          cursor: "pointer",
          marginBottom: 14,
          padding: 0,
        }}
      >
        ← Back to Traders
      </button>

      <Card>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: 10,
          }}
        >
          <div>
            <div
              style={{
                fontFamily: "Sora,sans-serif",
                fontWeight: 700,
                fontSize: "1.1rem",
              }}
            >
              {trader.fullName}
            </div>
            <div style={{ fontSize: "0.8rem", color: "#7A8C82", marginTop: 2 }}>
              {trader.phone}
            </div>
          </div>
          {statusBadge(trader.status)}
        </div>
        {[
          ["📍 Address", trader.address || "—"],
          ["🏪 Market", trader.market || "—"],
          ["🛒 Trade", trader.tradeType || "—"],
          ["🪪 ID Type", trader.idType || "NIN"],
          [
            "🔐 NIN/BVN",
            trader.ninBvn
              ? `${trader.idType}: ${trader.ninBvn}`
              : "— Not provided",
          ],
          ["📅 Joined", new Date(trader.createdAt).toLocaleDateString("en-NG")],
          ["💳 Loan Cycles", loans.length],
        ].map(([label, val]) => (
          <div
            key={label}
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "6px 0",
              borderTop: "1px solid #D6E8DC",
              fontSize: "0.82rem",
            }}
          >
            <span style={{ color: "#7A8C82" }}>{label}</span>
            <span
              style={{ fontWeight: 500, textAlign: "right", maxWidth: "60%" }}
            >
              {String(val)}
            </span>
          </div>
        ))}
      </Card>

      {/* Status controls */}
      {trader.status === "pending" && (
        <Card style={{ background: "#FFF8E1", borderColor: "#D4A017" }}>
          <CardTitle>⏳ Pending Approval</CardTitle>
          <p
            style={{ fontSize: "0.82rem", color: "#7A8C82", marginBottom: 12 }}
          >
            Review this trader's details and approve or reject their
            application.
          </p>
          <div style={{ display: "flex", gap: 10 }}>
            <Btn onClick={() => updateStatus("active")}>✅ Approve</Btn>
            <Btn variant="danger" onClick={() => updateStatus("suspended")}>
              🚫 Reject
            </Btn>
          </div>
        </Card>
      )}

      {trader.status === "active" && (
        <div
          style={{
            display: "flex",
            gap: 10,
            marginBottom: 14,
            flexWrap: "wrap",
          }}
        >
          {!activeLoan && (
            <Btn sm onClick={() => setShowLoan(!showLoan)}>
              💰 Give Loan
            </Btn>
          )}
          <Btn sm variant="danger" onClick={() => updateStatus("suspended")}>
            🚫 Suspend
          </Btn>
        </div>
      )}

      {trader.status === "suspended" && (
        <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
          <Btn sm onClick={() => updateStatus("active")}>
            ♻️ Reinstate
          </Btn>
          {loans.length === 0 && (
            <Btn sm variant="danger" onClick={deleteTrader}>
              🗑 Delete
            </Btn>
          )}
        </div>
      )}

      {loans.length === 0 && trader.status === "pending" && (
        <div style={{ marginBottom: 14 }}>
          <Btn sm variant="danger" onClick={deleteTrader}>
            🗑 Delete Test Account
          </Btn>
        </div>
      )}

      {/* New Loan Form */}
      {showLoan && (
        <Card style={{ border: "2px solid #1A7A4A", marginBottom: 14 }}>
          <CardTitle>💰 Create New Loan</CardTitle>
          <Select
            label="Principal Amount"
            value={loanForm.principal}
            onChange={(e) =>
              setLoanForm((f) => ({ ...f, principal: e.target.value }))
            }
          >
            <option value="10000">₦10,000</option>
            <option value="20000">₦20,000</option>
            <option value="30000">₦30,000</option>
            <option value="40000">₦40,000</option>
          </Select>
          <Input
            label="Daily Repayment (₦)"
            type="number"
            value={loanForm.dailyAmount}
            onChange={(e) =>
              setLoanForm((f) => ({ ...f, dailyAmount: e.target.value }))
            }
          />
          <Input
            label="Start Date"
            type="date"
            value={loanForm.startDate}
            onChange={(e) =>
              setLoanForm((f) => ({ ...f, startDate: e.target.value }))
            }
          />
          <div
            style={{
              background: "#E6F5ED",
              borderRadius: 8,
              padding: 10,
              fontSize: "0.8rem",
              color: "#1A7A4A",
              marginBottom: 12,
            }}
          >
            Total to repay: {fmt(Math.round(Number(loanForm.principal) * 1.25))}{" "}
            (25% interest)
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <Btn onClick={createLoan} disabled={saving}>
              {saving ? "Creating..." : "✅ Create Loan"}
            </Btn>
            <Btn variant="ghost" onClick={() => setShowLoan(false)}>
              Cancel
            </Btn>
          </div>
        </Card>
      )}

      {/* Active Loan */}
      {activeLoan && (
        <Card>
          <CardTitle>🔄 Active Loan — Cycle {activeLoan.cycle}</CardTitle>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 8,
              fontSize: "0.82rem",
              marginBottom: 12,
            }}
          >
            {[
              ["Principal", fmt(activeLoan.principal)],
              ["Total Repay", fmt(activeLoan.totalRepay)],
              ["Paid", fmt(activeLoan.totalPaid)],
              ["Remaining", fmt(activeLoan.totalRepay - activeLoan.totalPaid)],
              ["Daily", fmt(activeLoan.dailyAmount)],
              ["Days Left", `~${activeLoan.daysLeft || 0} days`],
            ].map(([l, v]) => (
              <div key={l}>
                <span style={{ color: "#7A8C82" }}>{l}: </span>
                <strong>{v}</strong>
              </div>
            ))}
          </div>
          <ProgressBar
            percent={activeLoan.progressPercent}
            gold={activeLoan.progressPercent >= 100}
          />
          <div
            style={{
              textAlign: "center",
              fontSize: "0.78rem",
              color: "#7A8C82",
              marginTop: 6,
              marginBottom: 14,
            }}
          >
            {activeLoan.progressPercent}% complete
          </div>
          <div style={{ borderTop: "1px solid #D6E8DC", paddingTop: 14 }}>
            <div
              style={{ fontWeight: 600, fontSize: "0.85rem", marginBottom: 10 }}
            >
              Record Payment
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
              <div style={{ flex: 1 }}>
                <Input
                  label="Amount (₦)"
                  type="number"
                  value={payForm.amount}
                  onChange={(e) =>
                    setPayForm((f) => ({ ...f, amount: e.target.value }))
                  }
                />
              </div>
              <div style={{ flex: 1 }}>
                <Input
                  label="Date"
                  type="date"
                  value={payForm.date}
                  onChange={(e) =>
                    setPayForm((f) => ({ ...f, date: e.target.value }))
                  }
                />
              </div>
            </div>
            <Btn
              full
              onClick={() => recordPayment(activeLoan._id)}
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : `💚 Record ₦${Number(payForm.amount).toLocaleString()} Payment`}
            </Btn>
          </div>
        </Card>
      )}

      {/* Loan History */}
      {loans
        .filter((l) => l.status !== "active")
        .map((loan) => (
          <Card key={loan._id}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 10,
              }}
            >
              <div
                style={{
                  fontFamily: "Sora,sans-serif",
                  fontWeight: 700,
                  fontSize: "0.9rem",
                }}
              >
                Cycle {loan.cycle}
              </div>
              <Badge color={loan.status === "completed" ? "gold" : "grey"}>
                {loan.status === "completed" ? "✅ Completed" : loan.status}
              </Badge>
            </div>
            <div
              style={{ fontSize: "0.8rem", color: "#7A8C82", marginBottom: 8 }}
            >
              {new Date(loan.startDate).toLocaleDateString("en-NG")} ·{" "}
              {fmt(loan.principal)} → {fmt(loan.totalRepay)}
            </div>
            <ProgressBar percent={loan.progressPercent} gold />
            <div
              style={{ fontSize: "0.78rem", color: "#7A8C82", marginTop: 5 }}
            >
              {fmt(loan.totalPaid)} collected
            </div>
          </Card>
        ))}
    </>
  );
}
