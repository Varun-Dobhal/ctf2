import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { api } from "../lib/api.js";
import { useAuth } from "../state/auth.jsx";

export function AdminPage() {
  const { team } = useAuth();
  const isAdmin = team?.role === "ADMIN";
  const [tab, setTab] = useState("challenges");

  if (!isAdmin) {
    return (
      <div className="panel p-8 text-center border-red-500/30 bg-red-50/10 dark:bg-red-900/10">
        <h2 className="text-xl font-bold text-red-600 dark:text-red-400 mb-2 font-mono uppercase tracking-widest">[ ACCESS DENIED ]</h2>
        <p className="text-red-800/70 dark:text-red-300/70">Admin role required to enter this sector.</p>
      </div>
    );
  }

  const tabs = [
    { id: "challenges", label: "Challenges" },
    { id: "teams", label: "Teams" },
    { id: "submissions", label: "Submissions" },
    { id: "results", label: "Results" },
    { id: "logs", label: "Logs" },
  ];

  return (
    <div className="space-y-6">
      <div className="panel p-6">
        <div className="text-xs font-mono tracking-widest uppercase text-emerald-600 dark:text-emerald-500 mb-2">[ sys:admin ]</div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mb-6">Operations Console</h1>

        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 text-sm font-mono tracking-wider uppercase rounded-lg transition-colors border ${tab === t.id
                  ? "bg-emerald-100 border-emerald-300 text-emerald-800 dark:bg-emerald-900/40 dark:border-emerald-700/60 dark:text-emerald-400 font-semibold"
                  : "bg-transparent border-zinc-200 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === "challenges" && <AdminChallenges />}
      {tab === "teams" && <AdminTeams />}
      {tab === "submissions" && <AdminSubmissions />}
      {tab === "results" && <AdminResults />}
      {tab === "logs" && <AdminLogs />}
    </div>
  );
}

/* ─────────────────────────── CHALLENGES ─────────────────────────── */
function AdminChallenges() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    id: "",
    title: "",
    description: "",
    points: 100,
    environment_url: "",
    hint: "",
    flagsText: "CTF{example_flag}",
  });

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/challenges");
      setItems(data.challenges);
    } catch (e) {
      toast.error(e?.response?.data?.error?.message ?? "Failed to load challenges");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const flags = useMemo(() => form.flagsText.split("\n").map((s) => s.trim()).filter(Boolean), [form.flagsText]);

  async function submit() {
    try {
      const payload = {
        title: form.title,
        description: form.description,
        points: Number(form.points),
        environment_url: form.environment_url,
        hint: form.hint ? form.hint : null,
        flags,
      };
      if (form.id) await api.put(`/challenges/${form.id}`, payload);
      else await api.post("/challenges", payload);
      toast.success(form.id ? "Challenge updated" : "Challenge created");
      resetForm();
      await load();
    } catch (e) {
      toast.error(e?.response?.data?.error?.message ?? "Save failed");
    }
  }

  async function del(id) {
    if (!confirm("Delete challenge?")) return;
    try {
      await api.delete(`/challenges/${id}`);
      toast.success("Deleted");
      await load();
    } catch (e) {
      toast.error(e?.response?.data?.error?.message ?? "Delete failed");
    }
  }

  const resetForm = () => setForm({ id: "", title: "", description: "", points: 100, environment_url: "", hint: "", flagsText: "CTF{example_flag}" });

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      {/* Form Panel */}
      <div className="panel overflow-hidden flex flex-col">
        <div className="bg-zinc-100 dark:bg-zinc-900/50 border-b border-zinc-200 dark:border-zinc-800 px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 font-mono text-sm font-bold uppercase tracking-widest text-zinc-800 dark:text-zinc-200">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            {form.id ? "Edit Challenge" : "New Challenge"}
          </div>
        </div>
        <div className="p-5 flex flex-col gap-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-widest text-emerald-600 dark:text-emerald-500 mb-1.5">Title</label>
            <input className="input" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} />
          </div>
          <div>
            <label className="block text-xs font-mono uppercase tracking-widest text-emerald-600 dark:text-emerald-500 mb-1.5">Description</label>
            <textarea className="input min-h-[100px] resize-y" value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-widest text-emerald-600 dark:text-emerald-500 mb-1.5">Points</label>
              <input type="number" className="input" value={form.points} onChange={(e) => setForm((p) => ({ ...p, points: Number(e.target.value) }))} />
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-widest text-emerald-600 dark:text-emerald-500 mb-1.5">Environment URL</label>
              <input className="input" value={form.environment_url} onChange={(e) => setForm((p) => ({ ...p, environment_url: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-mono uppercase tracking-widest text-emerald-600 dark:text-emerald-500 mb-1.5">Hint (optional)</label>
            <input className="input" value={form.hint} onChange={(e) => setForm((p) => ({ ...p, hint: e.target.value }))} />
          </div>
          <div>
            <label className="block text-xs font-mono uppercase tracking-widest text-emerald-600 dark:text-emerald-500 mb-1.5">Flags (One per line)</label>
            <textarea className="input font-mono min-h-[100px] resize-y" value={form.flagsText} onChange={(e) => setForm((p) => ({ ...p, flagsText: e.target.value }))} />
            <div className="text-xs font-mono text-zinc-500 mt-1">{flags.length} flag(s) detected</div>
          </div>
          <div className="flex gap-3 pt-2">
            <button className="btn-primary" onClick={submit}>{form.id ? "Update" : "Create"}</button>
            {form.id && <button className="btn-ghost" onClick={resetForm}>Cancel</button>}
          </div>
        </div>
      </div>

      {/* List Panel */}
      <div className="panel overflow-hidden flex flex-col">
        <div className="bg-zinc-100 dark:bg-zinc-900/50 border-b border-zinc-200 dark:border-zinc-800 px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 font-mono text-sm font-bold uppercase tracking-widest text-zinc-800 dark:text-zinc-200">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Manage Challenges
          </div>
          <button className="btn-ghost !px-3 !py-1 !font-mono text-xs uppercase" onClick={load} disabled={loading}>Refresh</button>
        </div>
        <div className="divide-y divide-zinc-200 dark:divide-zinc-800 flex-1 overflow-auto max-h-[800px]">
          {items.map((c) => (
            <div key={c.id} className="p-4 hover:bg-zinc-50 dark:hover:bg-zinc-900/30 transition-colors flex justify-between items-start gap-4">
              <div>
                <h3 className="font-bold text-zinc-900 dark:text-zinc-100 text-lg">{c.title}</h3>
                <div className="font-mono text-xs text-zinc-500 mt-1">
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">{c.points} pts</span> &middot; {c.flagsCount} flag(s)
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  className="btn-ghost !px-3 !py-1 !font-mono text-xs uppercase"
                  onClick={() => setForm({
                    id: c.id, title: c.title, description: c.description, points: c.points,
                    environment_url: c.environment_url, hint: "", flagsText: "CTF{replace_with_real_flags}"
                  })}
                >
                  Edit
                </button>
                <button className="btn-danger !px-3 !py-1 !font-mono text-xs uppercase" onClick={() => del(c.id)}>Delete</button>
              </div>
            </div>
          ))}
          {!loading && items.length === 0 && (
            <div className="p-12 text-center font-mono text-sm text-zinc-500">No challenges found.</div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────── TEAMS ─────────────────────────── */
function AdminTeams() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ team_name: "", password: "", confirm_password: "" });

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/teams");
      setTeams(data.teams);
    } catch (e) { toast.error(e?.response?.data?.error?.message ?? "Load failed"); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  async function createTeam() {
    if (!form.team_name.trim()) return toast.error("Team name required");
    if (form.password.length < 6) return toast.error("Password string too short (min 6)");
    if (form.password !== form.confirm_password) return toast.error("Passwords don't match");
    try {
      await api.post("/admin/teams", { team_name: form.team_name.trim(), password: form.password });
      toast.success("Team created");
      setForm({ team_name: "", password: "", confirm_password: "" });
      await load();
    } catch (e) { toast.error(e?.response?.data?.error?.message ?? "Create failed"); }
  }

  async function deleteTeam(id, name) {
    if (!confirm(`Delete team "${name}"? This is irreversible.`)) return;
    try {
      await api.delete(`/admin/teams/${id}`);
      toast.success("Team deleted");
      await load();
    } catch (e) { toast.error(e?.response?.data?.error?.message ?? "Delete failed"); }
  }

  return (
    <div className="space-y-6">
      <div className="panel overflow-hidden">
        <div className="bg-zinc-100 dark:bg-zinc-900/50 border-b border-zinc-200 dark:border-zinc-800 px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 font-mono text-sm font-bold uppercase tracking-widest text-zinc-800 dark:text-zinc-200">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Register Team
          </div>
        </div>
        <div className="p-5 flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className="block text-xs font-mono uppercase tracking-widest text-emerald-600 dark:text-emerald-500 mb-1.5">Team Name</label>
            <input className="input" value={form.team_name} onChange={(e) => setForm(p => ({ ...p, team_name: e.target.value }))} />
          </div>
          <div className="flex-1 w-full">
            <label className="block text-xs font-mono uppercase tracking-widest text-emerald-600 dark:text-emerald-500 mb-1.5">Password</label>
            <input type="password" className="input" value={form.password} onChange={(e) => setForm(p => ({ ...p, password: e.target.value }))} />
          </div>
          <div className="flex-1 w-full">
            <label className="block text-xs font-mono uppercase tracking-widest text-emerald-600 dark:text-emerald-500 mb-1.5">Confirm</label>
            <input type="password" className="input" value={form.confirm_password} onChange={(e) => setForm(p => ({ ...p, confirm_password: e.target.value }))} />
          </div>
          <button className="btn-primary whitespace-nowrap h-[46px]" onClick={createTeam}>Create</button>
        </div>
      </div>

      <div className="panel overflow-hidden">
        <div className="bg-zinc-100 dark:bg-zinc-900/50 border-b border-zinc-200 dark:border-zinc-800 px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 font-mono text-sm font-bold uppercase tracking-widest text-zinc-800 dark:text-zinc-200">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Manage Teams
          </div>
          <button className="btn-ghost !px-3 !py-1 !font-mono text-xs uppercase" onClick={load} disabled={loading}>Refresh</button>
        </div>
        <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {teams.map(t => (
            <details key={t.id} className="group p-4 hover:bg-zinc-50 dark:hover:bg-zinc-900/30 transition-colors">
              <summary className="flex justify-between items-center cursor-pointer list-none">
                <div className="flex items-center gap-3">
                  <span className="text-zinc-400 group-open:rotate-90 transition-transform">▶</span>
                  <div>
                    <div className="font-bold text-lg text-zinc-900 dark:text-zinc-100">{t.team_id}</div>
                    <div className="font-mono text-xs text-zinc-500 mt-1">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">{t.score} pts</span> &middot; {t.role}
                      {t.last_solve_time && ` · last: ${new Date(t.last_solve_time).toLocaleTimeString()}`}
                    </div>
                  </div>
                </div>
                {t.role === "USER" && <button className="btn-danger !px-3 !py-1 !font-mono text-xs uppercase" onClick={() => deleteTeam(t.id, t.team_id)}>Delete</button>}
              </summary>
              <div className="mt-4 pl-8">
                <div className="text-xs font-mono tracking-widest uppercase text-emerald-600 dark:text-emerald-500 mb-2">Solved Challenges ({t.solved.length})</div>
                {t.solved.length === 0 ? (
                  <div className="text-sm font-mono text-zinc-500">[ No solves ]</div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {t.solved.map((s, i) => (
                      <div key={`${s.challenge_id}-${i}`} className="bg-zinc-100 dark:bg-zinc-900 rounded p-3 border border-zinc-200 dark:border-zinc-800">
                        <div className="font-bold text-zinc-800 dark:text-zinc-200 text-sm whitespace-nowrap overflow-hidden text-ellipsis">{s.title}</div>
                        <div className="font-mono text-xs text-zinc-500 mt-1">{new Date(s.timestamp).toLocaleString()}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </details>
          ))}
          {!loading && teams.length === 0 && <div className="p-12 text-center font-mono text-sm text-zinc-500">No teams found.</div>}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────── SUBMISSIONS ─────────────────────────── */
function AdminSubmissions() {
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState("");
  const [editTs, setEditTs] = useState("");

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/submissions");
      setSubs(data.submissions);
    } catch (e) { toast.error("Load failed"); } finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  async function saveTimestamp() {
    if (!editId || !editTs) return;
    try {
      await api.put(`/admin/submissions/${editId}/timestamp`, { timestamp: new Date(editTs).toISOString() });
      toast.success("Updated");
      setEditId(""); setEditTs("");
      await load();
    } catch (e) { toast.error(e?.response?.data?.error?.message ?? "Update failed"); }
  }

  return (
    <div className="space-y-6">
      <div className="panel overflow-hidden">
        <div className="bg-zinc-100 dark:bg-zinc-900/50 border-b border-zinc-200 dark:border-zinc-800 px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 font-mono text-sm font-bold uppercase tracking-widest text-zinc-800 dark:text-zinc-200">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Edit Timestamp
          </div>
        </div>
        <div className="p-5 flex flex-col sm:flex-row gap-4 items-end">
          <div className="flex-1 w-full max-w-sm">
            <label className="block text-xs font-mono uppercase tracking-widest text-emerald-600 dark:text-emerald-500 mb-1.5">Submission ID</label>
            <input className="input" value={editId} onChange={(e) => setEditId(e.target.value)} placeholder="uuid..." />
          </div>
          <div className="flex-1 w-full max-w-sm">
            <label className="block text-xs font-mono uppercase tracking-widest text-emerald-600 dark:text-emerald-500 mb-1.5">New Timestamp DateTime Date</label>
            <input className="input" placeholder="e.g. 2024-01-01T12:00:00Z" value={editTs} onChange={(e) => setEditTs(e.target.value)} />
          </div>
          <button className="btn-primary h-[46px]" onClick={saveTimestamp}>Update</button>
        </div>
      </div>

      <div className="panel overflow-hidden">
        <div className="bg-zinc-100 dark:bg-zinc-900/50 border-b border-zinc-200 dark:border-zinc-800 px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 font-mono text-sm font-bold uppercase tracking-widest text-zinc-800 dark:text-zinc-200">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Latest Submissions
          </div>
          <button className="btn-ghost !px-3 !py-1 !font-mono text-xs uppercase" onClick={load} disabled={loading}>Refresh</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-zinc-50 dark:bg-zinc-900/50 text-xs font-mono uppercase tracking-wider text-zinc-500 border-b border-zinc-200 dark:border-zinc-800">
              <tr>
                <th className="px-5 py-3">Team</th>
                <th className="px-5 py-3">Challenge</th>
                <th className="px-5 py-3">Attempts Output</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Timestamp / ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {subs.map(s => (
                <tr key={s.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/30">
                  <td className="px-5 py-3 font-semibold text-zinc-900 dark:text-zinc-100">{s.team.name}</td>
                  <td className="px-5 py-3 text-zinc-700 dark:text-zinc-300">{s.challenge.title}</td>
                  <td className="px-5 py-3 font-mono text-zinc-600 dark:text-zinc-400">{s.attempts}</td>
                  <td className="px-5 py-3">
                    {s.is_correct ? (
                      <span className="inline-flex items-center px-2 py-1 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 font-mono text-xs uppercase font-bold">Correct</span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-1 rounded bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 font-mono text-xs uppercase font-bold">Wrong</span>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <div className="font-mono text-xs text-zinc-800 dark:text-zinc-200">{new Date(s.timestamp).toLocaleString()}</div>
                    <div className="font-mono text-[10px] text-zinc-400 dark:text-zinc-600 leading-tight mt-1 truncate max-w-[150px]" title={s.id}>{s.id}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && subs.length === 0 && <div className="p-8 text-center font-mono text-sm text-zinc-500">No submissions found.</div>}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────── RESULTS ─────────────────────────── */
function AdminResults() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/results");
      setResults(data.results);
    } catch (e) { toast.error("Load failed"); } finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  return (
    <div className="panel overflow-hidden">
      <div className="bg-zinc-100 dark:bg-zinc-900/50 border-b border-zinc-200 dark:border-zinc-800 px-5 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2 font-mono text-sm font-bold uppercase tracking-widest text-zinc-800 dark:text-zinc-200">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          Execution Results (Detailed)
        </div>
        <button className="btn-ghost !px-3 !py-1 !font-mono text-xs uppercase" onClick={load} disabled={loading}>Refresh</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-zinc-50 dark:bg-zinc-900/50 text-xs font-mono uppercase tracking-wider text-zinc-500 border-b border-zinc-200 dark:border-zinc-800">
            <tr>
              <th className="px-5 py-4 font-semibold">Team Name</th>
              <th className="px-5 py-4 font-semibold">Question / Challenge</th>
              <th className="px-5 py-4 font-semibold">Attempts Used</th>
              <th className="px-5 py-4 font-semibold">Total Team Score</th>
              <th className="px-5 py-4 font-semibold">Submission Time</th>
              <th className="px-5 py-4 font-semibold">State</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {results.map((r, i) => (
              <tr key={r.id || i} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/30">
                <td className="px-5 py-3 font-semibold text-zinc-900 dark:text-zinc-100">{r.team.name}</td>
                <td className="px-5 py-3 text-zinc-700 dark:text-zinc-300">{r.challenge.title}</td>
                <td className="px-5 py-3 font-mono text-zinc-600 dark:text-zinc-400">
                  {r.attempts} <span className="text-zinc-400 dark:text-zinc-600">/ {r.max_attempts}</span>
                </td>
                <td className="px-5 py-3">
                  <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{r.team.score}</span>
                </td>
                <td className="px-5 py-3 font-mono text-xs text-zinc-600 dark:text-zinc-400">{new Date(r.timestamp).toLocaleString()}</td>
                <td className="px-5 py-3">
                  {r.is_correct ? (
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold whitespace-nowrap">✔ Solved</span>
                  ) : (
                    <span className="text-red-500 font-bold whitespace-nowrap">✘ Incorrect</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && results.length === 0 && <div className="p-8 text-center font-mono text-sm text-zinc-500">No results data available.</div>}
      </div>
    </div>
  );
}

/* ─────────────────────────── LOGS ─────────────────────────── */
function AdminLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/logs");
      setLogs(data.logs);
    } catch (e) { toast.error("Load failed"); } finally { setLoading(false); }
  }

  useEffect(() => {
    load();
    const interval = setInterval(load, 15000); // Poll every 15s
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="panel overflow-hidden flex flex-col h-[800px]">
      <div className="bg-zinc-100 dark:bg-zinc-900/50 border-b border-zinc-200 dark:border-zinc-800 px-5 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2 font-mono text-sm font-bold uppercase tracking-widest text-zinc-800 dark:text-zinc-200">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          System Activity Stream
        </div>
        <div className="flex items-center gap-3">
          {loading && <span className="text-xs font-mono text-zinc-400">Loading...</span>}
          <button className="btn-ghost !px-3 !py-1 !font-mono text-xs uppercase" onClick={load} disabled={loading}>Sync</button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-white dark:bg-[#0a0a0a]">
        {logs.map((log) => (
          <div key={log.id} className="flex gap-4 p-3 rounded bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-100 dark:border-zinc-800/80">
            <div className="shrink-0 w-[120px] pt-0.5">
              <div className="font-mono text-xs text-zinc-500 dark:text-zinc-400">{new Date(log.timestamp).toLocaleTimeString()}</div>
              <div className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500 mt-1 uppercase tracking-widest">{log.eventType}</div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm text-zinc-800 dark:text-zinc-200 font-medium">
                {log.details}
              </div>
              <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs font-mono text-zinc-500 dark:text-zinc-500">
                {log.teamId && log.teamId !== "null" && (
                  <span className="flex items-center gap-1">
                    <span className="text-emerald-600 dark:text-emerald-500">team:</span> {log.teamId}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <span className="text-emerald-600 dark:text-emerald-500">ip:</span> {log.requestIp}
                </span>
                <span className="flex items-center gap-1">
                  <span className="text-emerald-600 dark:text-emerald-500">loc:</span> {log.location}
                </span>
              </div>
            </div>
          </div>
        ))}
        {!loading && logs.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-zinc-400 font-mono text-sm space-y-2">
            <div className="text-4xl opacity-50">~</div>
            <div>Stream is empty</div>
          </div>
        )}
      </div>
    </div>
  );
}
