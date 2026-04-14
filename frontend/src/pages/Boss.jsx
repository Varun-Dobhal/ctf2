import { useEffect, useState } from "react";
import axios from "axios";

export function BossPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // correct localStorage keys
        const token = localStorage.getItem("ctf_token");

        const res = await axios.get("http://localhost:4000/boss/challenges", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        console.log("BOSS DATA:", res.data);

        setData(res.data.challenges);
      } catch (err) {
        console.error("Boss fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="p-6 text-white">
      <h1 className="text-2xl mb-6">Panel</h1>

      {loading && <p>Loading...</p>}

      {!loading && data.length === 0 && (
        <p className="text-gray-400">No challenges found</p>
      )}

      {data.map((c) => (
        <div
          key={c.id}
          className="mb-6 border border-zinc-800 rounded p-4 bg-zinc-900"
        >
          <h2 className="text-lg font-semibold text-purple-400">{c.title}</h2>

          <p className="text-sm text-zinc-300 mt-2">{c.description}</p>

          <p className="text-xs text-zinc-500 mt-2">Points: {c.points}</p>

          <div className="mt-4">
            <strong className="text-zinc-300">Flags:</strong>

            {c.flags.map((f) => (
              <div key={f.id} className="text-green-400 text-sm mt-1 font-mono">
                {f.flag_value}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
