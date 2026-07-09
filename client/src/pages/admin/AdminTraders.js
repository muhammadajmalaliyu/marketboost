import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../utils/api";
import {
  Card,
  Badge,
  Btn,
  Input,
  Select,
  Spinner,
  Empty,
} from "../../components/shared/UI";

export default function AdminTraders() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const [traders, setTraders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatus] = useState(params.get("status") || "");
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    address: "",
    market: "",
    tradeType: "",
  });
  const [adding, setAdding] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/traders", {
        params: {
          status: statusFilter || undefined,
          search: search || undefined,
        },
      });
      setTraders(res.data);
    } catch {
      toast.error("Failed to load traders");
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [statusFilter, search]);

  const addTrader = async () => {
    if (!form.fullName || !form.phone)
      return toast.error("Name and phone required");
    setAdding(true);
    try {
      await api.post("/admin/traders", form);
      toast.success(form.fullName + " added");
      setShowAdd(false);
      setForm({
        fullName: "",
        phone: "",
        address: "",
        market: "",
        tradeType: "",
      });
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed");
    }
    setAdding(false);
  };

  const statusBadge = (s) => {
    if (s === "active") return <Badge color="green">Active</Badge>;
    if (s === "pending") return <Badge color="gold">Pending</Badge>;
    if (s === "suspended") return <Badge color="red">Suspended</Badge>;
  };

  if (loading) return <Spinner />;

  return (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 14,
        }}
      >
        <div
          style={{
            fontFamily: "Sora,sans-serif",
            fontSize: "1rem",
            fontWeight: 700,
          }}
        >
          Traders ({traders.length})
        </div>
        <Btn sm onClick={() => setShowAdd(true)}>
          ➕ Add Trader
        </Btn>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, phone..."
          style={{
            flex: 1,
            padding: "9px 12px",
            border: "1.5px solid #D6E8DC",
            borderRadius: 8,
            fontFamily: "inherit",
            fontSize: "0.85rem",
          }}
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatus(e.target.value)}
          style={{
            padding: "9px 12px",
            border: "1.5px solid #D6E8DC",
            borderRadius: 8,
            fontFamily: "inherit",
            fontSize: "0.85rem",
            background: "#fff",
          }}
        >
          <option value="">All</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      {/* Add trader panel */}
      {showAdd && (
        <Card style={{ marginBottom: 14, border: "2px solid #1A7A4A" }}>
          <div
            style={{
              fontFamily: "Sora,sans-serif",
              fontWeight: 700,
              marginBottom: 12,
            }}
          >
            Add Trader Manually
          </div>
          <Input
            label="Full Name *"
            value={form.fullName}
            onChange={(e) =>
              setForm((f) => ({ ...f, fullName: e.target.value }))
            }
          />
          <Input
            label="Phone *"
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
          />
          <Input
            label="Address"
            value={form.address}
            onChange={(e) =>
              setForm((f) => ({ ...f, address: e.target.value }))
            }
          />
          <Input
            label="Market"
            value={form.market}
            onChange={(e) => setForm((f) => ({ ...f, market: e.target.value }))}
          />
          <Input
            label="What They Sell"
            value={form.tradeType}
            onChange={(e) =>
              setForm((f) => ({ ...f, tradeType: e.target.value }))
            }
          />
          <div
            style={{ fontSize: "0.75rem", color: "#7A8C82", marginBottom: 12 }}
          >
            Default PIN = last 4 digits of phone number
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <Btn onClick={addTrader} disabled={adding}>
              {adding ? "Adding..." : "✅ Add Trader"}
            </Btn>
            <Btn variant="ghost" onClick={() => setShowAdd(false)}>
              Cancel
            </Btn>
          </div>
        </Card>
      )}

      {traders.length === 0 && <Empty icon="👥" title="No traders found" />}

      {traders.map((t) => (
        <div
          key={t._id}
          style={{
            background: "#fff",
            cursor: "pointer",
            borderRadius: "12px",
            padding: "16px",
            marginBottom: "14px",
            border: "1px soli #d6e8dc",
            cursor: "pointer",
            boxShadow: "0 2px 8px rgba(15,28,20,0.06)",
          }}
          onClick={() => nav("/admin/traders/" + t._id)}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
            }}
          >
            <div>
              <div
                style={{
                  fontWeight: 600,
                  fontSize: "0.95rem",
                  marginBottom: 3,
                }}
              >
                {t.fullName}
              </div>
              <div style={{ fontSize: "0.78rem", color: "#7A8C82" }}>
                {t.phone} · {t.market || "No market"}
              </div>
              <div
                style={{ fontSize: "0.75rem", color: "#7A8C82", marginTop: 2 }}
              >
                {t.tradeType || "Trader"}
              </div>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
                gap: 6,
              }}
            >
              {statusBadge(t.status)}
            </div>
          </div>
        </div>
      ))}
    </>
  );
}
