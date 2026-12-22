import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Bell, Camera, CheckCircle2, ChevronRight, Gift, LogOut, Receipt, ShieldCheck, Sparkles, Ticket, Upload, XCircle } from "lucide-react";
import "./styles.css";

const FIXED_OTP = "2580";
const STORAGE_KEY = "dhaara_customer_demo";

const defaultState = {
  loggedIn: false,
  mobile: "",
  name: "",
  email: "",
  ticket: {
    id: "TKT-DEMO-001",
    rounds: 0,
    status: "active",
    createdAt: new Date().toISOString(),
  },
  usedBills: [],
  notifications: [],
  rewardPhoto: null,
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...defaultState, ...JSON.parse(raw) } : defaultState;
  } catch {
    return defaultState;
  }
}

function App() {
  const [state, setState] = useState(loadState);
  const [screen, setScreen] = useState("home");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [bill, setBill] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [photo, setPhoto] = useState(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const firstTime = !state.loggedIn;

  function addNotification(text) {
    const notification = {
      id: Date.now(),
      text,
      createdAt: new Date().toLocaleString(),
      read: false,
    };
    setState(s => ({ ...s, notifications: [notification, ...s.notifications] }));
  }

  function sendOtp() {
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      setError("Enter a valid 10-digit Indian mobile number.");
      return;
    }
    setError("");
    setScreen("otp");
  }

  function verifyOtp() {
    if (otp !== FIXED_OTP) {
      setError("Incorrect OTP. For this demo, use 2580.");
      return;
    }
    const updated = {
      ...state,
      loggedIn: true,
      mobile,
      name: `Customer ${mobile.slice(-4)}`,
      email: "",
    };
    setState(updated);
    setError("");
    setMessage("Welcome to Dhaara Garments Loyalty!");
    setScreen("home");
  }

  function verifyBill() {
    const normalized = bill.trim().toUpperCase();
    if (!normalized) {
      setError("Enter the bill number.");
      return;
    }

    // Demo validation: accept bill numbers beginning with DG- followed by digits.
    if (!/^DG-\d{3,}$/.test(normalized)) {
      setError("Invalid bill number. Use a bill number like DG-10542.");
      return;
    }

    if (state.usedBills.includes(normalized)) {
      setError("This bill has already been used for a loyalty round.");
      return;
    }

    if (state.ticket.status === "completed") {
      setError("This ticket is complete. Claim your reward and start a new ticket.");
      return;
    }

    const nextRounds = state.ticket.rounds + 1;
    const updatedTicket = {
      ...state.ticket,
      rounds: nextRounds,
      status: nextRounds >= 5 ? "completed" : "active",
      completedAt: nextRounds >= 5 ? new Date().toISOString() : undefined,
    };

    const nextState = {
      ...state,
      ticket: updatedTicket,
      usedBills: [...state.usedBills, normalized],
    };

    setState(nextState);
    setBill("");
    setError("");

    if (nextRounds >= 5) {
      addNotification("🎉 Congratulations! You unlocked your FREE SHIRT.");
      setMessage("🎉 Ticket completed! Your FREE SHIRT is unlocked.");
    } else {
      const remaining = 5 - nextRounds;
      const notification =
        nextRounds === 4
          ? "👕 ONE MORE VISIT! Complete one more purchase to unlock your FREE SHIRT."
          : `🎯 ${nextRounds}/5 completed! ${remaining} more visit${remaining === 1 ? "" : "s"} to unlock your FREE SHIRT.`;
      addNotification(notification);
      setMessage("✓ Bill verified. Your loyalty round was added.");
    }
    setScreen("home");
  }

  function claimReward() {
    setScreen("reward");
    setMessage("");
  }

  function handlePhoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select an image.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setPhoto(reader.result);
    reader.readAsDataURL(file);
  }

  function startNewTicket() {
    if (!photo) {
      setError("Upload a photo of the FREE SHIRT you received first.");
      return;
    }
    const newTicket = {
      id: `TKT-${Date.now().toString().slice(-8)}`,
      rounds: 0,
      status: "active",
      createdAt: new Date().toISOString(),
    };
    setState(s => ({
      ...s,
      ticket: newTicket,
      rewardPhoto: photo,
    }));
    setPhoto(null);
    setError("");
    addNotification("🎟️ Your new FREE SHIRT ticket has started!");
    setScreen("home");
  }

  function logout() {
    setState(s => ({ ...s, loggedIn: false }));
    setMobile("");
    setOtp("");
    setScreen("login");
  }

  const rounds = state.ticket.rounds;
  const progress = `${rounds} / 5`;

  if (!state.loggedIn) {
    return (
      <div className="app-shell centered">
        <div className="auth-card">
          <div className="brand-mark">D</div>
          <p className="eyebrow">DHAARA GARMENTS</p>
          {screen === "otp" ? (
            <>
              <h1>Verify your number</h1>
              <p className="muted">Enter the 4-digit demo OTP shown below.</p>
              <div className="demo-otp">Demo OTP: <strong>{FIXED_OTP}</strong></div>
              <label>OTP</label>
              <input
                value={otp}
                onChange={e => setOtp(e.target.value.replace(/\D/g, "").slice(0, 4))}
                inputMode="numeric"
                maxLength={4}
                placeholder="••••"
                className="otp-input"
              />
              {error && <div className="error">{error}</div>}
              <button className="primary" onClick={verifyOtp}>VERIFY OTP <ChevronRight size={18}/></button>
              <button className="link-btn" onClick={() => { setScreen("login"); setError(""); }}>Change number</button>
            </>
          ) : (
            <>
              <h1>Earn your FREE SHIRT 👕</h1>
              <p className="muted">Scan, enter your bill number, and complete 5 rounds.</p>
              <label>Mobile number</label>
              <div className="phone-row">
                <span>+91</span>
                <input
                  value={mobile}
                  onChange={e => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  inputMode="numeric"
                  placeholder="9876543210"
                />
              </div>
              {error && <div className="error">{error}</div>}
              <button className="primary" onClick={sendOtp}>GET OTP <ChevronRight size={18}/></button>
              <p className="tiny">Version 1 uses a fixed demo OTP. Real SMS OTP can be connected later.</p>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="small-mark">D</div>
          <div><strong>DHAARA</strong><span>GARMENTS</span></div>
        </div>
        <div className="top-actions">
          <button className="icon-btn" onClick={() => setScreen("notifications")} aria-label="Notifications">
            <Bell size={20}/>
            {state.notifications.some(n => !n.read) && <i />}
          </button>
          <button className="icon-btn" onClick={logout} aria-label="Logout"><LogOut size={19}/></button>
        </div>
      </header>

      <main className="content">
        {message && <div className="success-banner">{message}<button onClick={() => setMessage("")}><XCircle size={16}/></button></div>}

        {screen === "home" && (
          <>
            <section className="hero">
              <div>
                <p className="eyebrow">WELCOME BACK</p>
                <h1>Hi, {state.name} 👋</h1>
                <p className="muted">Your next FREE SHIRT is getting closer.</p>
              </div>
              <div className="hero-icon"><Gift size={30}/></div>
            </section>

            <section className="ticket-card">
              <div className="ticket-head">
                <div><p className="eyebrow">YOUR LOYALTY TICKET</p><h2>FREE SHIRT</h2></div>
                <Ticket size={26}/>
              </div>
              <div className="circles">
                {[0,1,2,3,4].map(i => (
                  <div key={i} className={`round ${i < rounds ? "filled" : ""}`}>
                    {i < rounds ? <CheckCircle2 size={23}/> : <span>{i+1}</span>}
                  </div>
                ))}
              </div>
              <div className="progress-row"><strong>{progress}</strong><span>{rounds === 5 ? "Reward unlocked!" : `${5-rounds} more to go`}</span></div>
              {rounds === 4 && <div className="urgent"><Sparkles size={18}/> ONE MORE VISIT — your FREE SHIRT is waiting!</div>}
              {rounds === 5 ? (
                <button className="primary full" onClick={claimReward}>CLAIM FREE SHIRT <Gift size={18}/></button>
              ) : (
                <button className="primary full" onClick={() => setScreen("bill")}><Receipt size={18}/> VERIFY BILL & ADD ROUND</button>
              )}
            </section>

            <section className="quick-grid">
              <button onClick={() => setScreen("bill")}><Receipt/><span>Verify Bill</span><small>Use today's bill</small></button>
              <button onClick={() => setScreen("notifications")}><Bell/><span>Notifications</span><small>{state.notifications.length} updates</small></button>
            </section>

            <section className="info-card">
              <ShieldCheck size={20}/>
              <div><strong>One bill = one round</strong><p>Every valid bill number can be used only once.</p></div>
            </section>
          </>
        )}

        {screen === "bill" && (
          <section className="page-card">
            <button className="back" onClick={() => setScreen("home")}>← Back</button>
            <Receipt size={34}/>
            <h1>Verify your purchase</h1>
            <p className="muted">Enter the bill number printed on your Dhaara Garments bill.</p>
            <label>Bill number</label>
            <input value={bill} onChange={e => setBill(e.target.value.toUpperCase())} placeholder="DG-10542" autoFocus />
            {error && <div className="error">{error}</div>}
            <div className="demo-note">For this preview, valid bills use the format <strong>DG-12345</strong>.</div>
            <button className="primary full" onClick={verifyBill}>VERIFY BILL <CheckCircle2 size={18}/></button>
          </section>
        )}

        {screen === "reward" && (
          <section className="page-card reward-page">
            <div className="confetti">🎉</div>
            <Gift size={46}/>
            <p className="eyebrow">CONGRATULATIONS</p>
            <h1>FREE SHIRT UNLOCKED!</h1>
            <p className="muted">You've completed all 5 loyalty rounds.</p>
            <div className="reward-box"><strong>🎟️ {state.ticket.id}</strong><span>5 / 5 completed</span></div>
            <h3>Received your shirt?</h3>
            <p className="muted">Upload a photo of the shirt you received to start your next ticket.</p>
            <label className="upload-box">
              <Camera size={30}/>
              <span>{photo ? "Photo selected" : "Take / choose shirt photo"}</span>
              <input type="file" accept="image/*" capture="environment" onChange={handlePhoto}/>
            </label>
            {photo && <img className="preview" src={photo} alt="Selected shirt" />}
            {error && <div className="error">{error}</div>}
            <button className="primary full" onClick={startNewTicket}><Upload size={18}/> START NEW TICKET</button>
            <button className="link-btn" onClick={() => setScreen("home")}>I'll do this later</button>
          </section>
        )}

        {screen === "notifications" && (
          <section className="page-card">
            <button className="back" onClick={() => setScreen("home")}>← Back</button>
            <Bell size={34}/>
            <h1>Notifications</h1>
            {state.notifications.length === 0 ? (
              <div className="empty">No notifications yet. Your progress updates will appear here.</div>
            ) : (
              <div className="notification-list">
                {state.notifications.map(n => (
                  <div className="notification" key={n.id}><div className="notif-icon">🔔</div><div><strong>{n.text}</strong><small>{n.createdAt}</small></div></div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <nav className="bottom-nav">
        <button className={screen === "home" ? "active" : ""} onClick={() => setScreen("home")}><Ticket/><span>Ticket</span></button>
        <button className={screen === "bill" ? "active" : ""} onClick={() => setScreen("bill")}><Receipt/><span>Bill</span></button>
        <button className={screen === "notifications" ? "active" : ""} onClick={() => setScreen("notifications")}><Bell/><span>Alerts</span></button>
      </nav>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);