import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "../lib/api.js";

const LB_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=Orbitron:wght@400;600;700&display=swap');

  .lb-root { font-family: 'Share Tech Mono', monospace; display: flex; flex-direction: column; gap: 1.5rem; }

  /* ── panel ── */
  .lb-panel {
    background: rgba(8, 16, 22, 0.92);
    border: 1px solid rgba(0,255,170,0.15);
    border-radius: 14px; overflow: hidden; position: relative;
  }
  .lb-panel::before, .lb-panel::after {
    content: ''; position: absolute; width: 14px; height: 14px;
    border-color: rgba(0,255,170,0.45); border-style: solid; pointer-events: none; z-index: 2;
  }
  .lb-panel::before { top:-1px; left:-1px; border-width:2px 0 0 2px; border-radius:4px 0 0 0; }
  .lb-panel::after  { bottom:-1px; right:-1px; border-width:0 2px 2px 0; border-radius:0 0 4px 0; }
  .lb-panel-tr, .lb-panel-bl {
    position: absolute; width: 14px; height: 14px;
    border-color: rgba(0,255,170,0.45); border-style: solid; pointer-events: none; z-index: 2;
  }
  .lb-panel-tr { top:-1px; right:-1px; border-width:2px 2px 0 0; border-radius:0 4px 0 0; }
  .lb-panel-bl { bottom:-1px; left:-1px; border-width:0 0 2px 2px; border-radius:0 0 0 4px; }

  /* ── header bar ── */
  .lb-bar {
    display: flex; align-items: center; justify-content: space-between;
    padding: 12px 18px;
    border-bottom: 1px solid rgba(0,255,170,0.1);
    background: rgba(0,255,170,0.035); position: relative;
  }
  .lb-bar::after {
    content: ''; position: absolute; bottom:0; left:0; right:0; height:1px;
    background: linear-gradient(90deg, transparent, rgba(0,255,170,0.18), transparent);
  }
  .lb-bar-left { display: flex; flex-direction: column; gap: 2px; }
  .lb-bar-tag {
    font-size: 10px; letter-spacing: 0.18em; text-transform: uppercase;
    color: rgba(0,255,170,0.65);
  }
  .lb-bar-title {
    font-family: 'Orbitron', monospace; font-size: 16px; font-weight: 700;
    color: #ffffff; letter-spacing: 0.05em;
  }
  .lb-bar-right { display: flex; align-items: center; gap: 8px; }
  .lb-bar-dot {
    width: 6px; height: 6px; border-radius: 50%;
    background: #00ffaa; box-shadow: 0 0 6px #00ffaa;
    animation: lbBlink 2s ease-in-out infinite;
  }
  @keyframes lbBlink { 0%,100%{opacity:1} 50%{opacity:0.25} }
  .lb-bar-hint {
    font-size: 10px; letter-spacing: 0.1em; color: rgba(255,255,255,0.35);
  }

  /* ── table header ── */
  .lb-thead {
    display: grid; grid-template-columns: 60px 1fr 120px;
    padding: 10px 18px;
    border-bottom: 1px solid rgba(0,255,170,0.1);
    background: rgba(0,0,0,0.35);
    font-size: 10px; letter-spacing: 0.16em; text-transform: uppercase;
    color: rgba(0,255,170,0.55);
  }
  .lb-thead-score { text-align: right; }

  /* ── rows ── */
  .lb-row {
    display: grid; grid-template-columns: 60px 1fr 120px;
    padding: 13px 18px;
    border-bottom: 1px solid rgba(255,255,255,0.04);
    align-items: center;
    transition: background 0.15s;
    position: relative;
  }
  .lb-row:last-child { border-bottom: none; }
  .lb-row:hover { background: rgba(0,255,170,0.03); }

  /* rank cell */
  .lb-rank {
    font-family: 'Orbitron', monospace; font-size: 13px; font-weight: 600;
    color: rgba(255,255,255,0.35);
  }

  /* team name */
  .lb-team {
    font-size: 13px; font-weight: 500; color: #f0f4f8;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }

  /* score */
  .lb-score {
    text-align: right; font-family: 'Orbitron', monospace;
    font-size: 13px; font-weight: 600; color: #00ffaa;
    letter-spacing: 0.05em;
  }

  /* ── empty / loading ── */
  .lb-state {
    padding: 3rem 1rem; text-align: center;
    font-size: 11px; letter-spacing: 0.1em; color: rgba(255,255,255,0.3);
  }
  .lb-state-dot { display: inline-block; animation: lbBlink 1s ease-in-out infinite; }
`;

export function LeaderboardPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get("/leaderboard");
      setRows(data.rows ?? []);
    } catch (e) {
      toast.error(
        e?.response?.data?.error?.message ?? "Failed to load leaderboard",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    const id = window.setInterval(() => void load(), 120_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <>
      <style>{LB_STYLES}</style>
      <div className="lb-root">
        {/* Header */}
        <div className="lb-panel">
          <div className="lb-panel-tr" />
          <div className="lb-panel-bl" />
          <div className="lb-bar">
            <div className="lb-bar-left">
              <div className="lb-bar-tag">[ sys:rankings ]</div>
              <div className="lb-bar-title">Leaderboard</div>
            </div>
            <div className="lb-bar-right">
              <div className="lb-bar-dot" />
              <div className="lb-bar-hint">auto-sync every 2 min</div>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="lb-panel">
          <div className="lb-panel-tr" />
          <div className="lb-panel-bl" />

          <div className="lb-thead">
            <div>Rank</div>
            <div>Team</div>
            <div className="lb-thead-score">Score</div>
          </div>

          {loading ? (
            <div className="lb-state">
              // syncing data<span className="lb-state-dot">...</span>
            </div>
          ) : rows.length === 0 ? (
            <div className="lb-state">// no teams on the board yet</div>
          ) : (
            rows.map((r) => (
              <div key={r.team_name} className="lb-row">
                <div className="lb-rank">#{r.position}</div>
                <div className="lb-team">{r.team_name}</div>
                <div className="lb-score">{r.score}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}
