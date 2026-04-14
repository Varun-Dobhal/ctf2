import { useEffect } from "react";

export function Modal({ open, title, onClose, children }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=Orbitron:wght@600&display=swap');

        .modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 50;
          background: rgba(3, 7, 10, 0.82);
          backdrop-filter: blur(6px);
          -webkit-backdrop-filter: blur(6px);
          animation: backdropIn 0.18s ease both;
        }

        @keyframes backdropIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }

        .modal-stage {
          position: fixed;
          inset: 0;
          z-index: 51;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
        }

        .modal-panel {
          width: 100%;
          max-width: 768px;
          background: rgba(8, 16, 22, 0.95);
          border: 1px solid rgba(0, 255, 170, 0.14);
          border-radius: 14px;
          overflow: hidden;
          position: relative;
          animation: modalIn 0.22s cubic-bezier(0.16, 1, 0.3, 1) both;
          box-shadow:
            0 0 0 1px rgba(0, 255, 170, 0.04),
            0 32px 64px rgba(0, 0, 0, 0.6),
            0 0 80px rgba(0, 255, 170, 0.04);
        }

        @keyframes modalIn {
          from { opacity: 0; transform: scale(0.96) translateY(10px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }

        /* Corner brackets */
        .modal-panel::before,
        .modal-panel::after {
          content: '';
          position: absolute;
          width: 18px;
          height: 18px;
          border-color: rgba(0, 255, 170, 0.35);
          border-style: solid;
          pointer-events: none;
          z-index: 2;
        }
        .modal-panel::before {
          top: -1px; left: -1px;
          border-width: 2px 0 0 2px;
          border-radius: 4px 0 0 0;
        }
        .modal-panel::after {
          bottom: -1px; right: -1px;
          border-width: 0 2px 2px 0;
          border-radius: 0 0 4px 0;
        }

        .modal-corner-tr,
        .modal-corner-bl {
          position: absolute;
          width: 18px;
          height: 18px;
          border-color: rgba(0, 255, 170, 0.35);
          border-style: solid;
          pointer-events: none;
          z-index: 2;
        }
        .modal-corner-tr { top: -1px; right: -1px; border-width: 2px 2px 0 0; border-radius: 0 4px 0 0; }
        .modal-corner-bl { bottom: -1px; left: -1px; border-width: 0 0 2px 2px; border-radius: 0 0 0 4px; }

        /* Header */
        .modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 14px 20px;
          border-bottom: 1px solid rgba(0, 255, 170, 0.07);
          background: rgba(0, 255, 170, 0.025);
          position: relative;
        }

        .modal-header::after {
          content: '';
          position: absolute;
          bottom: 0; left: 0; right: 0;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(0,255,170,0.12), transparent);
        }

        .modal-title-wrap {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .modal-status-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #00ffaa;
          box-shadow: 0 0 6px #00ffaa;
          animation: dotBlink 2s ease-in-out infinite;
          flex-shrink: 0;
        }

        @keyframes dotBlink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.25; }
        }

        .modal-title {
          font-family: 'Orbitron', monospace;
          font-size: 13px;
          font-weight: 600;
          color: #e2e8f0;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }

        .modal-close-btn {
          font-family: 'Share Tech Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          padding: 6px 13px;
          border-radius: 6px;
          border: 1px solid rgba(255, 80, 80, 0.2);
          background: rgba(255, 80, 80, 0.04);
          color: rgba(255, 100, 100, 0.55);
          cursor: pointer;
          transition: all 0.18s;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .modal-close-btn::before {
          content: '×';
          font-size: 14px;
          line-height: 1;
          color: inherit;
        }

        .modal-close-btn:hover {
          border-color: rgba(255, 80, 80, 0.45);
          background: rgba(255, 80, 80, 0.1);
          color: rgba(255, 120, 120, 0.9);
        }

        /* Body */
        .modal-body {
          padding: 20px;
        }
      `}</style>

      <div className="modal-backdrop" onClick={onClose} />

      <div className="modal-stage">
        <div className="modal-panel">
          <div className="modal-corner-tr" />
          <div className="modal-corner-bl" />

          <div className="modal-header">
            <div className="modal-title-wrap">
              <div className="modal-status-dot" />
              <div className="modal-title">{title}</div>
            </div>
            <button className="modal-close-btn" onClick={onClose}>
              Close
            </button>
          </div>

          <div className="modal-body">{children}</div>
        </div>
      </div>
    </>
  );
}
