import React from "react";
import { useNavigate } from "react-router-dom";
import { Btn } from "../../components/shared/UI";

export default function HomePage() {
  const nav = useNavigate();
  return (
    <div style={{ minHeight: "100vh", background: "#F4FAF6" }}>
      {/* Header */}
      <header
        style={{
          background: "#0F1C14",
          padding: "14px 20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          position: "sticky",
          top: 0,
          zIndex: 100,
        }}
      >
        <div
          style={{
            fontFamily: "Sora,sans-serif",
            fontWeight: 700,
            fontSize: "1.25rem",
            color: "#fff",
          }}
        >
          Market<span style={{ color: "#D4A017" }}>Boost</span>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Btn
            sm
            variant="outline"
            onClick={() => nav("/login")}
            style={{ borderColor: "#3A5242", color: "#7AAA8A" }}
          >
            Sign In
          </Btn>
          <Btn sm onClick={() => nav("/register")}>
            Register
          </Btn>
        </div>
      </header>

      {/* Hero */}
      <div
        style={{
          background: "#0F1C14",
          padding: "48px 20px 36px",
          textAlign: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -60,
            left: -60,
            width: 220,
            height: 220,
            background:
              "radial-gradient(circle,rgba(212,160,23,0.15) 0%,transparent 70%)",
            borderRadius: "50%",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -40,
            right: -40,
            width: 200,
            height: 200,
            background:
              "radial-gradient(circle,rgba(26,122,74,0.2) 0%,transparent 70%)",
            borderRadius: "50%",
          }}
        />
        <div style={{ position: "relative", zIndex: 1 }}>
          <div
            style={{
              display: "inline-block",
              background: "rgba(212,160,23,0.12)",
              border: "1px solid rgba(212,160,23,0.35)",
              color: "#D4A017",
              fontSize: "0.72rem",
              fontWeight: 600,
              padding: "4px 14px",
              borderRadius: 20,
              letterSpacing: "0.8px",
              marginBottom: 18,
            }}
          >
            ✦ BUILT FOR NIGERIAN MARKET TRADERS ✦
          </div>
          <h1
            style={{
              fontFamily: "Sora,sans-serif",
              fontSize: "clamp(1.8rem, 5vw, 2.8rem)",
              fontWeight: 700,
              color: "#fff",
              lineHeight: 1.2,
              marginBottom: 16,
            }}
          >
            The push your
            <br />
            <span style={{ color: "#D4A017" }}>business needs</span>
          </h1>
          <p
            style={{
              color: "#7AAA8A",
              fontSize: "0.95rem",
              lineHeight: 1.7,
              maxWidth: 340,
              margin: "0 auto 28px",
            }}
          >
            Get ₦20,000 today. Pay ₦1,000 daily after your sales. We come to
            your stall — you never leave your market.
          </p>
          <div
            style={{
              display: "flex",
              gap: 10,
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <Btn onClick={() => nav("/register")}>
              ➕ Register Now — It's Free
            </Btn>
            <Btn
              variant="outline"
              onClick={() => nav("/login")}
              style={{ borderColor: "#3A5242", color: "#7AAA8A" }}
            >
              Already registered? Sign in
            </Btn>
          </div>
        </div>
      </div>

      {/* Stats strip */}
      <div
        style={{
          background: "#1A7A4A",
          padding: "16px 20px",
          display: "flex",
          justifyContent: "space-around",
          textAlign: "center",
        }}
      >
        {[
          ["₦20,000", "Monthly loan"],
          ["₦1,000", "Daily repayment"],
          ["25 days", "Typical cycle"],
          ["0%", "Hidden fees"],
        ].map(([val, lbl]) => (
          <div key={lbl}>
            <div
              style={{
                fontFamily: "Sora,sans-serif",
                fontWeight: 700,
                fontSize: "1.1rem",
                color: "#fff",
              }}
            >
              {val}
            </div>
            <div style={{ fontSize: "0.7rem", color: "rgba(255,255,255,0.7)" }}>
              {lbl}
            </div>
          </div>
        ))}
      </div>

      {/* Features */}
      <div style={{ padding: "24px 16px 0" }}>
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <h2
            style={{
              fontFamily: "Sora,sans-serif",
              fontSize: "1.2rem",
              fontWeight: 700,
              marginBottom: 6,
            }}
          >
            Why traders choose MarketBoost
          </h2>
          <p style={{ color: "#7A8C82", fontSize: "0.85rem" }}>
            Simple, fair, and built around how you work
          </p>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 10,
            marginBottom: 14,
          }}
        >
          {[
            [
              "💚",
              "Easy Access",
              "No bank account needed. No collateral. Just your word and your stall.",
            ],
            [
              "📅",
              "Pay After Sales",
              "We collect after you sell — never before. Your business first.",
            ],
            [
              "🔄",
              "Monthly Renewal",
              "Complete your cycle, get the next loan automatically.",
            ],
            [
              "📱",
              "Track Online",
              "Check your balance and payment history from your phone anytime.",
            ],
          ].map(([icon, title, desc]) => (
            <div
              key={title}
              style={{
                background: "#fff",
                border: "1px solid #D6E8DC",
                borderRadius: 12,
                padding: "16px 12px",
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: "1.8rem", marginBottom: 8 }}>{icon}</div>
              <div
                style={{
                  fontFamily: "Sora,sans-serif",
                  fontSize: "0.82rem",
                  fontWeight: 700,
                  marginBottom: 5,
                }}
              >
                {title}
              </div>
              <div
                style={{
                  fontSize: "0.75rem",
                  color: "#7A8C82",
                  lineHeight: 1.5,
                }}
              >
                {desc}
              </div>
            </div>
          ))}
        </div>

        {/* How it works */}
        <div
          style={{
            background: "#fff",
            border: "1px solid #D6E8DC",
            borderRadius: 14,
            padding: 18,
            marginBottom: 14,
          }}
        >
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
            How It Works
          </div>
          {[
            [
              "Register",
              "Fill in your name, phone number, and market location. Takes 2 minutes.",
            ],
            [
              "Verification",
              "Our team reviews and activates your account within 24 hours.",
            ],
            [
              "Receive ₦20,000",
              "Capital is disbursed to you at the start of your loan cycle.",
            ],
            [
              "Pay ₦1,000 Daily",
              "We come to your stall to collect after your daily sales are done.",
            ],
            [
              "Renew Next Month",
              "Full repayment unlocks your next loan automatically.",
            ],
          ].map(([title, desc], i) => (
            <div
              key={title}
              style={{
                display: "flex",
                gap: 14,
                alignItems: "flex-start",
                padding: "10px 0",
                borderBottom: i < 4 ? "1px solid #D6E8DC" : "none",
              }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: "50%",
                  background: "#1A7A4A",
                  color: "#fff",
                  fontFamily: "Sora,sans-serif",
                  fontWeight: 700,
                  fontSize: "0.82rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {i + 1}
              </div>
              <div>
                <div
                  style={{
                    fontWeight: 600,
                    fontSize: "0.88rem",
                    marginBottom: 2,
                  }}
                >
                  {title}
                </div>
                <div
                  style={{
                    fontSize: "0.78rem",
                    color: "#7A8C82",
                    lineHeight: 1.5,
                  }}
                >
                  {desc}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Promise */}
        <div
          style={{
            background: "linear-gradient(135deg,#1A7A4A 0%,#0d5c35 100%)",
            borderRadius: 14,
            padding: 20,
            marginBottom: 14,
            color: "#fff",
            textAlign: "center",
          }}
        >
          <h3
            style={{
              fontFamily: "Sora,sans-serif",
              fontSize: "1rem",
              fontWeight: 700,
              marginBottom: 10,
            }}
          >
            Our Promise to You
          </h3>
          <div
            style={{
              width: 40,
              height: 3,
              background: "#D4A017",
              borderRadius: 2,
              margin: "0 auto 12px",
            }}
          />
          <p style={{ fontSize: "0.82rem", opacity: 0.85, lineHeight: 1.7 }}>
            We are not a bank. We are your community partner — people who
            believe that the woman selling tomatoes and peppers at the market
            deserves the same chance to grow as any big business. MarketBoost
            will always be here, showing up at your stall, keeping your trade
            alive.
          </p>
        </div>

        {/* CTA */}
        <div
          style={{
            background: "#D4A017",
            borderRadius: 12,
            padding: 20,
            textAlign: "center",
            marginBottom: 24,
          }}
        >
          <div
            style={{
              fontFamily: "Sora,sans-serif",
              fontSize: "1.05rem",
              fontWeight: 700,
              color: "#0F1C14",
              marginBottom: 8,
            }}
          >
            Ready to Boost Your Business?
          </div>
          <p
            style={{
              fontSize: "0.82rem",
              color: "rgba(0,0,0,0.65)",
              marginBottom: 14,
            }}
          >
            Registration is free and takes less than 2 minutes.
          </p>
          <Btn
            full
            onClick={() => nav("/register")}
            style={{ background: "#0F1C14", color: "#fff" }}
          >
            ➕ Register Now
          </Btn>
        </div>

        <div
          style={{
            textAlign: "center",
            fontSize: "0.85rem",
            color: "#7A8C82",
            paddingBottom: 30,
          }}
        >
          MarketBoost — Keeping Nigerian Traders in Business
        </div>
        <div
          style={{
            textAlign: "center",
            fontSize: "0.95rem",
            color: "#7A8C82",
            paddingBottom: 30,
          }}
        >
          Powered by: AUDIO ARTS AFRICA 🇳🇬
        </div>
      </div>
    </div>
  );
}
