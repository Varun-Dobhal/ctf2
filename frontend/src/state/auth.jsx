import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import toast from "react-hot-toast";
import { api, setAuthToken } from "../lib/api";

const AuthCtx = createContext(null);

const LS_TOKEN = "ctf_token";
const LS_TEAM = "ctf_team";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(LS_TOKEN));
  const [team, setTeam] = useState(() => {
    const raw = localStorage.getItem(LS_TEAM);
    return raw ? JSON.parse(raw) : null;
  });

  useEffect(() => {
    setAuthToken(token);
  }, [token]);

  useEffect(() => {
    if (token) localStorage.setItem(LS_TOKEN, token);
    else localStorage.removeItem(LS_TOKEN);
  }, [token]);

  useEffect(() => {
    if (team) localStorage.setItem(LS_TEAM, JSON.stringify(team));
    else localStorage.removeItem(LS_TEAM);
  }, [team]);

  const value = useMemo(
    () => ({
      token,
      team,
      async login(team_id, password) {
        const { data } = await api.post("/auth/login", { team_id, password });
        setToken(data.token);
        setTeam(data.team);
        toast.success(`Welcome, ${data.team.team_id}`);
      },
      logout() {
        setToken(null);
        setTeam(null);
        setAuthToken(null);
      },
      setScore(score) {
        setTeam((t) => (t ? { ...t, score } : t));
      },
    }),
    [token, team],
  );

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
