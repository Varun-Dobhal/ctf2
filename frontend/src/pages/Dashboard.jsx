import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { api } from "../lib/api.js";
import { Modal } from "../components/Modal.jsx";
import { useAuth } from "../state/auth.jsx";

const DASH_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=Orbitron:wght@400;600;700&family=Inter:wght@400;500;600&display=swap');

  .dash-root { font-family: 'Inter', sans-serif; display: flex; flex-direction: column; gap: 1.5rem; }

  /* ── panels ── */
  .dash-panel {
    background: rgba(8, 16, 22, 0.92);
    border: 1px solid rgba(0,255,170,0.15);
    border-radius: 14px;
    overflow: hidden;
    position: relative;
  }
  .dash-panel::before, .dash-panel::after {
    content: ''; position: absolute; width: 14px; height: 14px;
    border-color: rgba(0,255,170,0.45); border-style: solid; pointer-events: none; z-index: 2;
  }
  .dash-panel::before { top:-1px; left:-1px; border-width:2px 0 0 2px; border-radius:4px 0 0 0; }
  .dash-panel::after  { bottom:-1px; right:-1px; border-width:0 2px 2px 0; border-radius:0 0 4px 0; }
  .dash-panel-tr, .dash-panel-bl {
    position: absolute; width: 14px; height: 14px;
    border-color: rgba(0,255,170,0.45); border-style: solid; pointer-events: none; z-index: 2;
  }
  .dash-panel-tr { top:-1px; right:-1px; border-width:2px 2px 0 0; border-radius:0 4px 0 0; }
  .dash-panel-bl { bottom:-1px; left:-1px; border-width:0 0 2px 2px; border-radius:0 0 0 4px; }

  .dash-panel-body { padding: 1.25rem; }

  /* ── header bar ── */
  .dash-bar {
    display: flex; align-items: center; justify-content: space-between;
    padding: 12px 18px;
    border-bottom: 1px solid rgba(0,255,170,0.1);
    background: rgba(0,255,170,0.035);
    position: relative;
  }
  .dash-bar::after {
    content: ''; position: absolute; bottom:0; left:0; right:0; height:1px;
    background: linear-gradient(90deg, transparent, rgba(0,255,170,0.18), transparent);
  }
  .dash-bar-title {
    font-family: 'Orbitron', monospace; font-size: 11px; font-weight: 700;
    color: #f0f4f8; letter-spacing: 0.1em; text-transform: uppercase;
    display: flex; align-items: center; gap: 8px;
  }
  .dash-bar-dot {
    width: 6px; height: 6px; border-radius: 50%;
    background: #00ffaa; box-shadow: 0 0 6px #00ffaa;
    animation: dashBlink 2s ease-in-out infinite;
  }
  @keyframes dashBlink { 0%,100%{opacity:1} 50%{opacity:0.25} }

  /* ── section label ── */
  .dash-section-tag {
    font-family: 'Share Tech Mono', monospace; font-size: 10px;
    letter-spacing: 0.18em; text-transform: uppercase;
    color: rgba(0,255,170,0.65); margin-bottom: 4px;
  }
  .dash-section-title {
    font-family: 'Orbitron', monospace; font-size: 18px; font-weight: 700;
    color: #ffffff; letter-spacing: 0.04em;
  }

  /* ── stat chips ── */
  .dash-stat-row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
  .dash-stat {
    font-family: 'Share Tech Mono', monospace; font-size: 11px;
    letter-spacing: 0.1em; color: rgba(255,255,255,0.5);
    background: rgba(0,0,0,0.35); border: 1px solid rgba(255,255,255,0.08);
    border-radius: 7px; padding: 5px 12px;
  }
  .dash-stat .hi { color: #00ffaa; font-weight: 600; }

  /* ── challenge grid ── */
  .dash-grid { display: grid; gap: 1rem; }
  @media (min-width: 768px) { .dash-grid { grid-template-columns: repeat(2, 1fr); } }
  @media (min-width: 1280px) { .dash-grid { grid-template-columns: repeat(3, 1fr); } }

  /* ── challenge card ── */
  .dash-card {
    background: rgba(8, 16, 22, 0.92);
    border: 1px solid rgba(0,255,170,0.12);
    border-radius: 12px; padding: 18px;
    cursor: pointer; text-align: left; width: 100%;
    position: relative; overflow: hidden;
    transition: border-color 0.2s, transform 0.15s, box-shadow 0.2s;
  }
  .dash-card::before, .dash-card::after {
    content: ''; position: absolute; width: 10px; height: 10px;
    border-color: rgba(0,255,170,0.3); border-style: solid; pointer-events: none;
    transition: border-color 0.2s;
  }
  .dash-card::before { top:-1px; left:-1px; border-width:1px 0 0 1px; border-radius:3px 0 0 0; }
  .dash-card::after  { bottom:-1px; right:-1px; border-width:0 1px 1px 0; border-radius:0 0 3px 0; }
  .dash-card:hover {
    border-color: rgba(0,255,170,0.32);
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0,255,170,0.06);
  }
  .dash-card:hover::before, .dash-card:hover::after { border-color: rgba(0,255,170,0.55); }
  .dash-card--solved {
    border-color: rgba(0,255,170,0.25);
    background: rgba(0,255,170,0.03);
  }

  /* scan-line shimmer on hover */
  .dash-card-shine {
    position: absolute; top:0; left:-100%; width:100%; height:100%;
    background: linear-gradient(90deg, transparent, rgba(0,255,170,0.04), transparent);
    transition: left 0.5s;
    pointer-events: none;
  }
  .dash-card:hover .dash-card-shine { left: 100%; }

  .dash-card-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
  .dash-card-title {
    font-size: 14px;
    font-weight: 600;
    color: #f0f4f8;

    /* FIX */
    word-break: break-word;
    overflow-wrap: anywhere;
    line-height: 1.4;
  }

  .dash-card-desc {
    margin-top: 6px;
    font-size: 12px;
    color: rgba(255,255,255,0.45);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;

    overflow: hidden;
    line-height: 1.5;

    /* EXTRA SAFETY */
    word-break: break-word;
    overflow-wrap: anywhere;
  }

  .dash-pts-badge {
    font-family: 'Share Tech Mono', monospace; font-size: 11px; letter-spacing: 0.08em;
    flex-shrink: 0; background: rgba(0,255,170,0.08);
    border: 1px solid rgba(0,255,170,0.2); border-radius: 6px;
    padding: 4px 9px; color: #00ffaa; white-space: nowrap;
  }

  .dash-card-footer { margin-top: 14px; display: flex; flex-wrap: wrap; gap: 6px; }
  .dash-chip {
    font-family: 'Share Tech Mono', monospace; font-size: 10px; letter-spacing: 0.08em;
    background: rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.08);
    border-radius: 6px; padding: 4px 9px; color: rgba(255,255,255,0.45);
  }
  .dash-chip .val { color: #f0f4f8; }
  .dash-chip--solved {
    background: rgba(0,255,170,0.08); border-color: rgba(0,255,170,0.25);
    color: #00ffaa;
  }

  /* ── buttons ── */
  .dash-btn-ghost {
    font-family: 'Share Tech Mono', monospace; font-size: 10px;
    letter-spacing: 0.12em; text-transform: uppercase;
    padding: 7px 14px; border-radius: 6px;
    border: 1px solid rgba(255,255,255,0.15); background: transparent;
    color: rgba(255,255,255,0.6); cursor: pointer; transition: all 0.18s;
  }
  .dash-btn-ghost:hover { border-color: rgba(255,255,255,0.3); color: #ffffff; background: rgba(255,255,255,0.06); }
  .dash-btn-ghost:disabled { opacity: 0.35; cursor: not-allowed; }

  .dash-btn-primary {
    font-family: 'Orbitron', monospace; font-size: 10px; font-weight: 700;
    letter-spacing: 0.16em; text-transform: uppercase;
    padding: 9px 20px; border-radius: 7px;
    border: 1px solid rgba(0,255,170,0.45); background: rgba(0,255,170,0.1);
    color: #00ffaa; cursor: pointer; transition: all 0.18s; position: relative; overflow: hidden;
  }
  .dash-btn-primary::before {
    content: ''; position: absolute; top:0; left:-100%; width:100%; height:100%;
    background: linear-gradient(90deg, transparent, rgba(0,255,170,0.09), transparent);
    transition: left 0.4s;
  }
  .dash-btn-primary:hover::before { left: 100%; }
  .dash-btn-primary:hover { border-color: rgba(0,255,170,0.7); background: rgba(0,255,170,0.18); box-shadow: 0 0 16px rgba(0,255,170,0.1); }
  .dash-btn-primary:disabled { opacity: 0.35; cursor: not-allowed; }

  /* ── modal content ── */
  .dash-modal-desc {
    font-size: 13px;
    color: rgba(255,255,255,0.65);
    line-height: 1.6;

    /* 🔥 MAIN FIX */
    max-height: 300px;
    overflow-y: auto;

    word-break: break-word;
    overflow-wrap: anywhere;

    padding-right: 6px; /* scrollbar space */
  }
  .dash-modal-meta { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; }
  .dash-meta-link {
    font-family: 'Share Tech Mono', monospace; font-size: 10px; letter-spacing: 0.1em;
    text-decoration: none; background: rgba(0,255,170,0.08);
    border: 1px solid rgba(0,255,170,0.22); border-radius: 6px;
    padding: 5px 11px; color: #00ffaa; transition: all 0.18s;
  }
  .dash-meta-link:hover { background: rgba(0,255,170,0.16); border-color: rgba(0,255,170,0.45); }
  .dash-modal-desc::-webkit-scrollbar {
    width: 6px;
  }
  .dash-modal-desc::-webkit-scrollbar-thumb {
    background: rgba(0,255,170,0.3);
    border-radius: 4px;
  }
  /* ── flag submission panel ── */
  .dash-submit-panel {
    background: rgba(0,0,0,0.3); border: 1px solid rgba(0,255,170,0.1);
    border-radius: 10px; padding: 16px; margin-top: 14px;
  }
  .dash-submit-heading {
    font-family: 'Share Tech Mono', monospace; font-size: 10px;
    letter-spacing: 0.18em; text-transform: uppercase;
    color: rgba(0,255,170,0.65); margin-bottom: 12px;
  }
  .dash-flag-row { display: flex; flex-direction: column; gap: 6px; margin-bottom: 10px; }
  @media (min-width: 480px) { .dash-flag-row { flex-direction: row; align-items: center; } }

  .dash-input {
    flex: 1; background: rgba(0,0,0,0.5); border: 1px solid rgba(0,255,170,0.18);
    border-radius: 8px; color: #f0f4f8;
    font-family: 'Share Tech Mono', monospace; font-size: 12px;
    padding: 9px 13px; outline: none; transition: border-color 0.18s, box-shadow 0.18s;
    letter-spacing: 0.04em; width: 100%; box-sizing: border-box;
  }
  .dash-input::placeholder { color: rgba(255,255,255,0.2); }
  .dash-input:focus { border-color: rgba(0,255,170,0.5); box-shadow: 0 0 0 3px rgba(0,255,170,0.07); }
  .dash-input:disabled { opacity: 0.4; cursor: not-allowed; }

  .dash-flag-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
  .dash-badge-solved {
    font-family: 'Share Tech Mono', monospace; font-size: 10px; letter-spacing: 0.1em;
    background: rgba(0,255,170,0.08); border: 1px solid rgba(0,255,170,0.25);
    border-radius: 5px; padding: 4px 9px; color: #00ffaa;
  }
  .dash-badge-pending {
    font-family: 'Share Tech Mono', monospace; font-size: 10px; letter-spacing: 0.1em;
    background: rgba(0,0,0,0.35); border: 1px solid rgba(255,255,255,0.1);
    border-radius: 5px; padding: 4px 9px; color: rgba(255,255,255,0.4);
  }

  .dash-notice {
    margin-top: 12px; border-radius: 8px; padding: 10px 14px;
    font-family: 'Share Tech Mono', monospace; font-size: 11px; letter-spacing: 0.06em;
  }
  .dash-notice--success {
    background: rgba(0,255,170,0.07); border: 1px solid rgba(0,255,170,0.22);
    color: rgba(0,255,170,0.85);
  }
  .dash-notice--danger {
    background: rgba(255,80,80,0.07); border: 1px solid rgba(255,80,80,0.22);
    color: rgba(255,120,120,0.85);
  }

  .dash-empty {
    padding: 2.5rem 1rem; text-align: center;
    font-family: 'Share Tech Mono', monospace; font-size: 11px;
    color: rgba(255,255,255,0.3); letter-spacing: 0.1em;
  }
`;

export function DashboardPage() {
  const { team, setScore } = useAuth();
  const [loading, setLoading] = useState(true);
  const [challenges, setChallenges] = useState([]);
  const [active, setActive] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get("/challenges");
      setChallenges(data.challenges);
    } catch (e) {
      toast.error(
        e?.response?.data?.error?.message ?? "Failed to load challenges",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  const solvedCount = useMemo(
    () => challenges.filter((c) => c.progress.isSolved).length,
    [challenges],
  );

  return (
    <>
      <style>{DASH_STYLES}</style>
      <div className="dash-root">
        {/* Header panel */}
        <div className="dash-panel">
          <div className="dash-panel-tr" />
          <div className="dash-panel-bl" />
          <div className="dash-bar">
            <div className="dash-bar-title">
              <div className="dash-bar-dot" />[ sys:dashboard ]
            </div>
            <button
              className="dash-btn-ghost"
              onClick={() => void load()}
              disabled={loading}
            >
              {loading ? "Syncing..." : "Refresh"}
            </button>
          </div>
          <div className="dash-panel-body">
            <div className="dash-section-tag">[ operator ]</div>
            <div className="dash-section-title">Welcome, {team?.team_id}</div>
            <div className="dash-stat-row">
              <div className="dash-stat">
                Score: <span className="hi">{team?.score ?? 0} pts</span>
              </div>
              <div className="dash-stat">
                Solved: <span className="hi">{solvedCount}</span> /{" "}
                {challenges.length}
              </div>
            </div>
          </div>
        </div>

        {/* Challenge grid */}
        {challenges.length === 0 && !loading && (
          <div className="dash-panel">
            <div className="dash-panel-tr" />
            <div className="dash-panel-bl" />
            <div className="dash-empty">// no challenges deployed</div>
          </div>
        )}

        <div className="dash-grid">
          {challenges.map((c) => (
            <button
              key={c.id}
              className={`dash-card${c.progress.isSolved ? " dash-card--solved" : ""}`}
              onClick={() => setActive(c)}
            >
              <div className="dash-card-shine" />
              <div className="dash-card-header">
                <div className="dash-card-title">{c.title}</div>
                <div className="dash-pts-badge">{c.points} pts</div>
              </div>
              <div className="dash-card-desc">{c.description}</div>
              <div className="dash-card-footer">
                <div className="dash-chip">
                  Attempts:{" "}
                  <span className="val">{c.progress.attemptsLeft}</span>
                </div>
                <div className="dash-chip">
                  Flags:{" "}
                  <span className="val">
                    {c.flags.filter((f) => f.solved).length}/{c.flagsCount}
                  </span>
                </div>
                {c.progress.isSolved && (
                  <div className="dash-chip dash-chip--solved">[ SOLVED ]</div>
                )}
              </div>
            </button>
          ))}
        </div>

        <Modal
          open={!!active}
          title={
            active ? `${active.title} • ${active.points} pts` : "Challenge"
          }
          onClose={() => setActive(null)}
        >
          {active && (
            <ChallengeModalBody
              challenge={active}
              onUpdated={(updated) => {
                setChallenges((prev) =>
                  prev.map((c) => (c.id === updated.id ? updated : c)),
                );
                setActive(updated);
              }}
              onScore={(score) => setScore(score)}
            />
          )}
        </Modal>
      </div>
    </>
  );
}

function ChallengeModalBody({ challenge, onUpdated, onScore }) {
  const [inputs, setInputs] = useState(() => challenge.flags.map(() => ""));
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setInputs(challenge.flags.map(() => ""));
  }, [challenge.id]);

  async function refreshChallenge() {
    const { data } = await api.get("/challenges");
    const updated = data.challenges.find((c) => c.id === challenge.id);
    if (updated) onUpdated(updated);
  }

  async function submitFlag(value) {
    if (!value.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await api.post("/submit", {
        challenge_id: challenge.id,
        flag: value,
      });
      if (data.correct) toast.success(`Correct! +${data.awarded_points} pts`);
      else
        toast.error(`Incorrect. Attempts left: ${data.progress.attemptsLeft}`);
      onScore(data.team.score);
      await refreshChallenge();
    } catch (e) {
      toast.error(e?.response?.data?.error?.message ?? "Submission failed");
      await refreshChallenge().catch(() => {});
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <style>{DASH_STYLES}</style>
      <div>
        <div className="dash-modal-desc">{challenge.description}</div>
        {/* 🔥 HINTS SECTION */}
        {challenge.hint && (
          <div style={{ marginTop: "12px" }}>
            <div className="dash-submit-heading">// Hint</div>

            <div
              style={{
                background: "rgba(0,255,170,0.05)",
                border: "1px solid rgba(0,255,170,0.15)",
                padding: "10px 12px",
                borderRadius: "8px",
                fontSize: "12px",
                color: "rgba(255,255,255,0.7)",
                lineHeight: "1.5",
                wordBreak: "break-word",
              }}
            >
              💡 {challenge.hint}
            </div>
          </div>
        )}
        <div className="dash-modal-meta">
          <a
            href={challenge.environment_url}
            target="_blank"
            rel="noreferrer"
            className="dash-meta-link"
          >
            ↗ Open Environment
          </a>
          <div className="dash-chip">
            Attempts left:{" "}
            <span className="val">{challenge.progress.attemptsLeft}</span>
          </div>
          <div className="dash-chip">
            Flags solved:{" "}
            <span className="val">
              {challenge.flags.filter((f) => f.solved).length}/
              {challenge.flagsCount}
            </span>
          </div>
        </div>

        <div className="dash-submit-panel">
          <div className="dash-submit-heading">
            // Submit Flags — case-insensitive, trimmed
          </div>

          {challenge.flags.map((f, idx) => {
            const solved = f.solved;
            const disabled =
              solved ||
              challenge.progress.isSolved ||
              challenge.progress.attemptsLeft <= 0;
            return (
              <div key={f.id} className="dash-flag-row">
                <input
                  className="dash-input"
                  placeholder={`Flag ${idx + 1}`}
                  value={inputs[idx] ?? ""}
                  disabled={disabled || submitting}
                  onChange={(e) =>
                    setInputs((prev) => {
                      const next = [...prev];
                      next[idx] = e.target.value;
                      return next;
                    })
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") void submitFlag(inputs[idx] ?? "");
                  }}
                />
                <div className="dash-flag-actions">
                  {solved ? (
                    <span className="dash-badge-solved">[ SOLVED ]</span>
                  ) : (
                    <span className="dash-badge-pending">pending</span>
                  )}
                  <button
                    className="dash-btn-primary"
                    disabled={disabled || submitting}
                    onClick={() => void submitFlag(inputs[idx] ?? "")}
                  >
                    Submit
                  </button>
                </div>
              </div>
            );
          })}

          {challenge.progress.isSolved && (
            <div className="dash-notice dash-notice--success">
              // Challenge fully solved — submissions disabled
            </div>
          )}
          {!challenge.progress.isSolved &&
            challenge.progress.attemptsLeft <= 0 && (
              <div className="dash-notice dash-notice--danger">
                // Attempts exhausted — submissions disabled
              </div>
            )}
        </div>
      </div>
    </>
  );
}
