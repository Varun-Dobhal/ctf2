import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../state/auth.jsx";

export function LoginPage() {
  const { login, team } = useAuth();
  const nav = useNavigate();
  const [teamId, setTeamId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const roleRedirect = (role) => {
    if (role === "USER") return "/dashboard";
    if (role === "ADMIN") return "/admin";
    if (role === "SUPER_USER") return "/leaderboard";
    if (role === "BOSS") return "/boss";
    return "/login";
  };

  useEffect(() => {
    if (team?.role) {
      nav(roleRedirect(team.role));
    }
  }, [team]);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=Orbitron:wght@400;600;800&family=Inter:wght@300;400;500&display=swap');

        .ctf-root {
          min-height: 100vh;
          background: #050a0f;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
          font-family: 'Inter', sans-serif;
        }

        /* Animated grid background */
        .ctf-root::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(0, 255, 180, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 255, 180, 0.03) 1px, transparent 1px);
          background-size: 40px 40px;
          animation: gridScroll 20s linear infinite;
        }

        @keyframes gridScroll {
          0% { background-position: 0 0; }
          100% { background-position: 40px 40px; }
        }

        /* Radial glow layers */
        .ctf-root::after {
          content: '';
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse 60% 50% at 50% 0%, rgba(0, 200, 140, 0.08) 0%, transparent 60%),
            radial-gradient(ellipse 40% 30% at 80% 100%, rgba(59, 130, 246, 0.06) 0%, transparent 50%),
            radial-gradient(ellipse 50% 40% at 10% 60%, rgba(139, 92, 246, 0.05) 0%, transparent 50%);
          pointer-events: none;
        }

        /* Scanlines overlay */
        .scanlines {
          position: absolute;
          inset: 0;
          background: repeating-linear-gradient(
            0deg,
            transparent,
            transparent 2px,
            rgba(0, 0, 0, 0.08) 2px,
            rgba(0, 0, 0, 0.08) 4px
          );
          pointer-events: none;
          z-index: 1;
        }

        .ctf-container {
          position: relative;
          z-index: 10;
          width: 100%;
          max-width: 480px;
          padding: 1.5rem;
        }

        /* University header */
        .uni-header {
          text-align: center;
          margin-bottom: 2rem;
          animation: fadeDown 0.6s ease both;
        }

        @keyframes fadeDown {
          from { opacity: 0; transform: translateY(-16px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .uni-logo-ring {
          width: 64px;
          height: 64px;
          margin: 0 auto 1rem;
          margin-top: -150px;
          border-radius: 50%;
          border: 1.5px solid rgba(0, 255, 170, 0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(0, 255, 170, 0.05);
          position: relative;
          animation: ringPulse 3s ease-in-out infinite;
        }

        @keyframes ringPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(0, 255, 170, 0.0), inset 0 0 0 0 rgba(0,255,170,0); }
          50% { box-shadow: 0 0 16px 2px rgba(0, 255, 170, 0.12), inset 0 0 8px 0px rgba(0,255,170,0.05); }
        }

        .uni-logo-ring svg {
          width: 32px;
          height: 32px;
        }

        .uni-name {
          font-family: 'Orbitron', monospace;
          font-size: 18px;
          font-weight: 600;
          letter-spacing: 0.2em;
          color: rgba(0, 255, 170, 0.6);
          text-transform: uppercase;
          line-height: 1.6;
        }

        .ctf-event-name {
          font-family: 'Orbitron', monospace;
          font-size: 15px;
          font-weight: 800;
          color: #ffffff;
          letter-spacing: 0.05em;
          margin-top: 10px;
        }

        .ctf-event-name span {
          color: #00ffaa;
        }

        /* Main panel */
        .ctf-panel {
          background: rgba(255, 255, 255, 0.025);
          border: 1px solid rgba(0, 255, 170, 0.12);
          border-radius: 16px;
          padding: 2rem;
          backdrop-filter: blur(12px);
          position: relative;
          overflow: hidden;
          animation: fadeUp 0.7s ease 0.1s both;
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Corner accents */
        .ctf-panel::before,
        .ctf-panel::after {
          content: '';
          position: absolute;
          width: 20px;
          height: 20px;
          border-color: rgba(0, 255, 170, 0.4);
          border-style: solid;
        }
        .ctf-panel::before {
          top: -1px; left: -1px;
          border-width: 2px 0 0 2px;
          border-radius: 4px 0 0 0;
        }
        .ctf-panel::after {
          bottom: -1px; right: -1px;
          border-width: 0 2px 2px 0;
          border-radius: 0 0 4px 0;
        }

        .panel-inner-tl,
        .panel-inner-br {
          position: absolute;
          width: 20px;
          height: 20px;
          border-color: rgba(0, 255, 170, 0.4);
          border-style: solid;
        }
        .panel-inner-tl { top: -1px; right: -1px; border-width: 2px 2px 0 0; border-radius: 0 4px 0 0; }
        .panel-inner-br { bottom: -1px; left: -1px; border-width: 0 0 2px 2px; border-radius: 0 0 0 4px; }

        .panel-header {
          margin-bottom: 1.75rem;
        }

        .panel-tag {
          font-family: 'Share Tech Mono', monospace;
          font-size: 10px;
          color: rgba(0, 255, 170, 0.5);
          letter-spacing: 0.15em;
          text-transform: uppercase;
          display: flex;
          align-items: center;
          gap: 6px;
          margin-bottom: 8px;
        }

        .panel-tag::before {
          content: '';
          display: inline-block;
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #00ffaa;
          box-shadow: 0 0 6px #00ffaa;
          animation: blink 1.5s ease-in-out infinite;
        }

        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }

        .panel-title {
          font-family: 'Orbitron', monospace;
          font-size: 20px;
          font-weight: 700;
          color: #ffffff;
          letter-spacing: 0.03em;
          margin: 0 0 6px;
        }

        .panel-subtitle {
          font-size: 13px;
          color: rgba(255, 255, 255, 0.4);
          font-weight: 300;
          letter-spacing: 0.01em;
        }

        .panel-subtitle strong {
          color: rgba(255, 255, 255, 0.75);
          font-weight: 500;
        }

        /* Divider */
        .ctf-divider {
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(0, 255, 170, 0.15), transparent);
          margin-bottom: 1.5rem;
        }

        /* Form */
        .ctf-form {
          display: flex;
          flex-direction: column;
          gap: 1.1rem;
        }

        .field-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .ctf-label {
          font-family: 'Share Tech Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: rgba(0, 255, 170, 0.5);
        }

        .ctf-input {
          background: rgba(0, 0, 0, 0.4) !important;
          border: 1px solid rgba(0, 255, 170, 0.12) !important;
          border-radius: 8px !important;
          color: #e2e8f0 !important;
          font-family: 'Share Tech Mono', monospace !important;
          font-size: 14px !important;
          padding: 10px 14px !important;
          transition: border-color 0.2s, box-shadow 0.2s !important;
          outline: none !important;
          width: 100% !important;
          box-sizing: border-box !important;
          letter-spacing: 0.05em;
        }

        .ctf-input::placeholder {
          color: rgba(255, 255, 255, 0.15) !important;
        }

        .ctf-input:focus {
          border-color: rgba(0, 255, 170, 0.4) !important;
          box-shadow: 0 0 0 3px rgba(0, 255, 170, 0.06), inset 0 0 16px rgba(0, 255, 170, 0.02) !important;
        }

        /* Submit button */
        .ctf-btn {
          position: relative;
          width: 100%;
          padding: 12px 24px;
          background: linear-gradient(135deg, rgba(0, 255, 170, 0.12), rgba(0, 200, 140, 0.06));
          border: 1px solid rgba(0, 255, 170, 0.3);
          border-radius: 8px;
          color: #00ffaa;
          font-family: 'Orbitron', monospace;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          cursor: pointer;
          transition: all 0.2s;
          margin-top: 4px;
          overflow: hidden;
        }

        .ctf-btn::before {
          content: '';
          position: absolute;
          top: 0; left: -100%;
          width: 100%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(0, 255, 170, 0.08), transparent);
          transition: left 0.4s;
        }

        .ctf-btn:hover::before {
          left: 100%;
        }

        .ctf-btn:hover:not(:disabled) {
          background: linear-gradient(135deg, rgba(0, 255, 170, 0.2), rgba(0, 200, 140, 0.12));
          border-color: rgba(0, 255, 170, 0.55);
          box-shadow: 0 0 20px rgba(0, 255, 170, 0.1);
        }

        .ctf-btn:active:not(:disabled) {
          transform: scale(0.98);
        }

        .ctf-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .btn-loading {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .spinner {
          width: 12px;
          height: 12px;
          border: 1.5px solid rgba(0, 255, 170, 0.2);
          border-top-color: #00ffaa;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>

      <div className="ctf-root">
        <div className="scanlines" />

        <div className="ctf-container">
          {/* University header */}
          <div className="uni-header">
            <div className="uni-logo-ring">
              <svg
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle
                  cx="16"
                  cy="16"
                  r="13"
                  stroke="rgba(0,255,170,0.5)"
                  strokeWidth="1.5"
                />
                <path
                  d="M8 20 L16 8 L24 20"
                  stroke="rgba(0,255,170,0.8)"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                  fill="none"
                />
                <path
                  d="M10.5 20 L21.5 20"
                  stroke="rgba(0,255,170,0.8)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <circle cx="16" cy="16" r="2.5" fill="rgba(0,255,170,0.4)" />
              </svg>
            </div>
            <div className="uni-name">Graphic Era Deemed to be University</div>
            <div className="ctf-event-name">
              CAPTURE<span> THE</span> FLAG
            </div>
          </div>

          {/* Login Panel */}
          <div className="ctf-panel">
            <div className="panel-inner-tl" />
            <div className="panel-inner-br" />

            <div className="panel-header">
              <div className="panel-tag">Team Auth Portal</div>
              <h1 className="panel-title">Access Console</h1>
              <p className="panel-subtitle">
                Enter your <strong>team_id</strong> and password to begin.
              </p>
            </div>

            <div className="ctf-divider" />

            <form
              className="ctf-form"
              onSubmit={async (e) => {
                e.preventDefault();
                setLoading(true);
                try {
                  await login(teamId.trim(), password);
                } catch (err) {
                  toast.error(
                    err?.response?.data?.error?.message ?? "Login failed",
                  );
                } finally {
                  setLoading(false);
                }
              }}
            >
              <div className="field-group">
                <label className="ctf-label">team_id</label>
                <input
                  className="ctf-input"
                  value={teamId}
                  onChange={(e) => setTeamId(e.target.value)}
                  placeholder="your_team_id"
                  autoFocus
                />
              </div>

              <div className="field-group">
                <label className="ctf-label">password</label>
                <input
                  className="ctf-input"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••"
                />
              </div>

              <button className="ctf-btn" disabled={loading}>
                {loading ? (
                  <span className="btn-loading">
                    <span className="spinner" />
                    Authenticating...
                  </span>
                ) : (
                  "Initialize Session"
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
