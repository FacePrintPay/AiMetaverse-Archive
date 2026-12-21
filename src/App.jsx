import { useEffect, useMemo, useState } from "react";
import { ROUTES } from "./routes";

function getRoute() {
  const hash = window.location.hash.replace(/^#\/?/, "");
  if (hash && ROUTES.includes(hash)) return hash;
  const parts = window.location.pathname.split("/").filter(Boolean);
  const last = parts[parts.length - 1];
  return ROUTES.includes(last) ? last : "overview";
}

export default function App() {
  const [route, setRoute] = useState(getRoute);
  const [query, setQuery] = useState("");
  const [prompt, setPrompt] = useState("");
  const [urls, setUrls] = useState([]);
  const [logs, setLogs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("aimv:logs") || "{}");
    } catch {
      return {};
    }
  });

  useEffect(() => {
    const onHash = () => setRoute(getRoute());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    fetch("./all_deployed_urls.txt")
      .then((r) => (r.ok ? r.text() : ""))
      .then((txt) => {
        const list = txt
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter((s) => s.startsWith("http"));
        setUrls(list);
      })
      .catch(() => {});
  }, []);

  const filteredRoutes = useMemo(
    () => ROUTES.filter((r) => r.toLowerCase().includes(query.trim().toLowerCase())),
    [query]
  );

  function navigate(next) {
    window.location.hash = `#/${next}`;
    setRoute(next);
  }

  async function runModule(e) {
    e.preventDefault();
    const val = prompt.trim();
    if (!val) return;
    let reply = `[local-queue] ${route}: ${val}`;
    try {
      const res = await fetch("http://127.0.0.1:11434/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "qwen2.5-coder:3b", prompt: val, stream: false }),
      });
      if (res.ok) {
        const data = await res.json();
        reply = data.response || reply;
      }
    } catch {}
    const nextLogs = {
      ...logs,
      [route]: [...(logs[route] || []).slice(-19), `> ${val}\n${reply}`],
    };
    setLogs(nextLogs);
    localStorage.setItem("aimv:logs", JSON.stringify(nextLogs));
    setPrompt("");
  }

  const title = route.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <div className="min-h-screen bg-[#0d1117] text-[#e6edf3] flex flex-col">
      <header className="sticky top-0 z-20 flex flex-wrap items-center gap-3 border-b border-[#30363d] bg-[#161b22] px-4 py-3">
        <button
          onClick={() => navigate("overview")}
          className="font-semibold text-sky-400 hover:underline cursor-pointer"
        >
          CONSTELLATION 25 // Ai Metaverse
        </button>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter 44 subpages..."
          className="rounded-md border border-[#30363d] bg-[#0d1117] px-3 py-1.5 text-sm outline-none focus:border-sky-400"
        />
        <span className="ml-auto text-xs text-[#8b949e]">
          Deployed URLs loaded: {urls.length}
        </span>
      </header>

      <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-4 p-4 md:grid-cols-[240px_1fr]">
        <aside className="max-h-[80vh] overflow-y-auto rounded-lg border border-[#30363d] bg-[#161b22] p-2">
          {filteredRoutes.map((r) => (
            <button
              key={r}
              onClick={() => navigate(r)}
              className={`block w-full rounded px-3 py-1.5 text-left text-sm cursor-pointer ${
                r === route
                  ? "bg-sky-500/20 text-sky-300 font-medium"
                  : "text-[#8b949e] hover:bg-[#0d1117] hover:text-[#e6edf3]"
              }`}
            >
              /{r}
            </button>
          ))}
        </aside>

        <main className="space-y-4">
          <section className="rounded-lg border border-[#30363d] bg-[#161b22] p-5">
            <div className="flex items-center justify-between gap-2">
              <h1 className="text-xl font-semibold">{title}</h1>
              <span className="rounded bg-[#0d1117] px-2 py-1 text-xs text-[#8b949e]">
                #/{route}
              </span>
            </div>
            <p className="mt-2 text-sm text-[#8b949e]">
              Active module workspace. Actions persist in localStorage and fall back cleanly when Ollama on 127.0.0.1:11434 is offline.
            </p>
            <form onSubmit={runModule} className="mt-4 flex gap-2">
              <input
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={`Run command or prompt for ${title}...`}
                className="flex-1 rounded-md border border-[#30363d] bg-[#0d1117] px-3 py-2 text-sm outline-none focus:border-sky-400"
              />
              <button
                type="submit"
                className="rounded-md bg-sky-500 px-4 py-2 text-sm font-medium text-[#0d1117] hover:bg-sky-400 cursor-pointer"
              >
                Execute
              </button>
            </form>
            <pre className="mt-4 max-h-72 overflow-y-auto rounded-md border border-[#30363d] bg-[#010409] p-3 text-xs whitespace-pre-wrap">
              {(logs[route] || ["Ready."]).join("\n---\n")}
            </pre>
          </section>

          {route === "overview" && urls.length > 0 && (
            <section className="rounded-lg border border-[#30363d] bg-[#161b22] p-5">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-[#8b949e]">
                Inventory Preview ({urls.length})
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {urls.slice(0, 12).map((u) => (
                  <a
                    key={u}
                    href={u}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="truncate rounded border border-[#30363d] bg-[#0d1117] px-3 py-2 text-xs text-sky-400 hover:border-sky-400"
                  >
                    {u}
                  </a>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
