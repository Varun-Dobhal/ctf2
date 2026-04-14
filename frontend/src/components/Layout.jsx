import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { clsx } from "clsx";
import { useAuth } from "../state/auth.jsx";
import { ThemeToggle } from "./ThemeToggle.jsx";

function NavItem({ to, label }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        clsx(
          "px-3 py-1.5 rounded-md text-sm font-medium tracking-wider uppercase font-mono transition-colors",
          isActive
            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400"
            : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-zinc-200 dark:hover:bg-zinc-800",
        )
      }
    >
      {label}
    </NavLink>
  );
}

export function Layout() {
  const { team, logout } = useAuth();
  const nav = useNavigate();
  const role = team?.role ?? null;

  const showDashboard = role === "USER";
  const showLeaderboard = role === "SUPER_USER";
  const showAdmin = role === "ADMIN";

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 dark:bg-zinc-950 transition-colors duration-200">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded bg-emerald-100 dark:bg-emerald-900/40 border border-emerald-300 dark:border-emerald-700/50 flex items-center justify-center font-bold text-emerald-700 dark:text-emerald-400 transition-colors group-hover:bg-emerald-200 dark:group-hover:bg-emerald-900/60">
              GEU
            </div>
            <div>
              <div className="font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
                Capture The Flag
              </div>
              <div className="text-xs uppercase tracking-widest text-emerald-600 dark:text-emerald-500 font-mono">
                Platform
              </div>
            </div>
          </Link>

          <div className="flex items-center gap-4">
            {team ? (
              <>
                <nav className="hidden sm:flex items-center gap-1">
                  {showDashboard && (
                    <NavItem to="/dashboard" label="Dashboard" />
                  )}
                  {showLeaderboard && (
                    <NavItem to="/leaderboard" label="Leaderboard" />
                  )}
                  {showAdmin && <NavItem to="/admin" label="Admin" />}
                </nav>

                <div className="flex items-center gap-4 pl-4 border-l border-zinc-200 dark:border-zinc-800">
                  <div className="text-right hidden sm:block">
                    <div className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                      {team.team_id}
                    </div>
                    <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                      {team.score} pts
                    </div>
                  </div>
                  <ThemeToggle />
                  <button
                    className="btn border border-red-200 dark:border-red-900/50 bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-900/20 dark:hover:bg-red-900/40 dark:text-red-400 text-xs px-3 py-1.5 uppercase font-mono tracking-wider"
                    onClick={() => {
                      logout();
                      nav("/login");
                    }}
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-4">
                <span className="text-xs uppercase tracking-wider font-mono text-zinc-500 dark:text-zinc-400">
                  [ Not Authenticated ]
                </span>
                <ThemeToggle />
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-950/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-mono uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              GEU · CTF Platform · Hack-Era 2.0 2026
            </span>
          </div>
          <div className="text-xs font-mono uppercase tracking-widest text-zinc-400 dark:text-zinc-500 flex gap-1">
            Proudly Hosted by{" "}
            <span className="text-emerald-600 dark:text-emerald-500">
              The Department of Cyber Security & IoT Research
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
