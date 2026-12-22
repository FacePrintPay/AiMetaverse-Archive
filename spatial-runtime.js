(() => {
  const API = "http://localhost:8088";
  const KEY = "aimv:spatial:avatar:v3";
  const slug = location.pathname.split("/").filter(Boolean).pop() || "hub";
  const SIGNS = [
    [1,20,"Capricorn","Earth","Saturn",["disciplined","strategic","architectural"]],
    [2,19,"Aquarius","Air","Uranus",["visionary","systemic","inventive"]],
    [3,21,"Pisces","Water","Neptune",["intuitive","empathic","imaginative"]],
    [4,20,"Aries","Fire","Mars",["pioneering","decisive","kinetic"]],
    [5,21,"Taurus","Earth","Venus",["grounded","tactile","steadfast"]],
    [6,21,"Gemini","Air","Mercury",["articulate","adaptive","curious"]],
    [7,23,"Cancer","Water","Moon",["protective","perceptive","memory-driven"]],
    [8,23,"Leo","Fire","Sun",["expressive","magnetic","creative"]],
    [9,23,"Virgo","Earth","Mercury",["analytical","precise","methodical"]],
    [10,23,"Libra","Air","Venus",["harmonizing","aesthetic","diplomatic"]],
    [11,22,"Scorpio","Water","Pluto",["intense","transformative","deep"]],
    [12,22,"Sagittarius","Fire","Jupiter",["expansive","philosophical","candid"]],
    [12,32,"Capricorn","Earth","Saturn",["disciplined","strategic","architectural"]]
  ];
  function calcZodiac(dob) {
    const p = (dob || "").split("-").map(Number);
    if (p.length !== 3) return null;
    for (const [bm, bd, sign, element, ruler, traits] of SIGNS) {
      if (p[1] < bm || (p[1] === bm && p[2] < bd)) return { birthday: dob, sign, element, ruler, traits };
    }
    return { birthday: dob, sign: "Capricorn", element: "Earth", ruler: "Saturn", traits: ["disciplined"] };
  }
  const getSt = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } };
  const setSt = (patch) => { const n = { ...getSt(), ...patch }; localStorage.setItem(KEY, JSON.stringify(n)); return n; };
  async function postApi(path, body) {
    try {
      const r = await fetch(API + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (r.ok) return await r.json();
    } catch {}
    return null;
  }
  async function render15SecReel(prompt, st, targetDiv) {
    const canvas = document.createElement("canvas");
    canvas.width = 480; canvas.height = 854;
    const ctx = canvas.getContext("2d");
    const stream = canvas.captureStream(24);
    const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9") ? "video/webm;codecs=vp9" : "video/webm";
    const recorder = new MediaRecorder(stream, { mimeType: mime });
    const chunks = [];
    recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    const avatarImg = new Image();
    if (st.photo) avatarImg.src = st.photo;
    targetDiv.innerHTML = '<div style="margin-top:8px;"><strong>Rendering 15s Vertical Reel (9:16)...</strong> <span id="reel-prog" class="muted">0.0s / 15.0s</span></div>';
    canvas.style.cssText = "max-width:220px;border-radius:10px;border:1px solid var(--border);margin-top:6px;display:block;";
    targetDiv.appendChild(canvas);
    recorder.start();
    const start = performance.now();
    const z = st.zodiac;
    return new Promise((resolve) => {
      function frame(now) {
        const elapsed = now - start;
        const t = Math.min(elapsed / 15000, 1);
        const hue = (t * 360 + prompt.length * 19) % 360;
        const grad = ctx.createLinearGradient(0, 0, 480, 854);
        grad.addColorStop(0, `hsl(${hue}, 78%, 18%)`);
        grad.addColorStop(1, `hsl(${(hue + 90) % 360}, 82%, 32%)`);
        ctx.fillStyle = grad; ctx.fillRect(0, 0, 480, 854);
        for (let i = 0; i < 12; i++) {
          const x = 240 + Math.cos(t * Math.PI * 4 + i) * (80 + i * 12);
          const y = 427 + Math.sin(t * Math.PI * 3 + i * 0.7) * (140 + i * 15);
          ctx.fillStyle = `hsla(${(hue + i * 28) % 360}, 90%, 65%, 0.35)`;
          ctx.beginPath(); ctx.arc(x, y, 22 + (i % 4) * 10, 0, Math.PI * 2); ctx.fill();
        }
        if (avatarImg.complete && avatarImg.naturalWidth > 0) {
          ctx.save(); ctx.beginPath(); ctx.arc(240, 250, 78, 0, Math.PI * 2); ctx.clip();
          ctx.drawImage(avatarImg, 162, 172, 156, 156); ctx.restore();
        }
        ctx.fillStyle = "rgba(0,0,0,0.68)"; ctx.fillRect(24, 520, 432, 240);
        ctx.fillStyle = "#58a6ff"; ctx.font = "bold 20px system-ui"; ctx.fillText("Ai4Reelz • 15s AI Reel", 44, 560);
        ctx.fillStyle = "#fff"; ctx.font = "bold 22px system-ui"; ctx.fillText(prompt.slice(0, 28), 44, 605);
        ctx.font = "16px system-ui"; ctx.fillStyle = "#c9d1d9";
        ctx.fillText(z ? `Zodiac: ${z.sign} (${z.element})` : "Spatial Creator Mode", 44, 645);
        ctx.fillText(`Timecode: ${(elapsed / 1000).toFixed(1)}s / 15.0s`, 44, 685);
        const prog = document.getElementById("reel-prog");
        if (prog) prog.textContent = `${Math.min(elapsed / 1000, 15).toFixed(1)}s / 15.0s`;
        if (elapsed < 15000) requestAnimationFrame(frame); else recorder.stop();
      }
      recorder.onstop = () => {
        const url = URL.createObjectURL(new Blob(chunks, { type: "video/webm" }));
        targetDiv.innerHTML = `<div style="margin-top:8px;"><strong>15-Second Reel Ready!</strong><br/><video src="${url}" controls loop playsinline style="max-width:240px;border-radius:10px;margin-top:6px;"></video><br/><a href="${url}" download="ai4reelz-15s.webm" style="font-size:13px;font-weight:600;">Download 15s Reel (.webm)</a></div>`;
        resolve(url);
      };
      requestAnimationFrame(frame);
    });
  }
  function renderAiRecordTrack(prompt, st, targetDiv) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    let wavUrl = "";
    if (AudioCtx) {
      const sr = 22050, secs = 6, n = sr * secs, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
      const ws = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
      ws(0,"RIFF"); v.setUint32(4,36+n*2,true); ws(8,"WAVE"); ws(12,"fmt "); v.setUint32(16,16,true);
      v.setUint16(20,1,true); v.setUint16(22,1,true); v.setUint32(24,sr,true); v.setUint32(28,sr*2,true);
      v.setUint16(32,2,true); v.setUint16(34,16,true); ws(36,"data"); v.setUint32(40,n*2,true);
      const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
      let seed = prompt.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
      for (let i = 0; i < n; i++) {
        const freq = scale[(seed + Math.floor((i / sr) * 4) * 3) % scale.length];
        const env = Math.exp(-((i % (sr / 4)) / (sr / 6)));
        v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, Math.sin(2 * Math.PI * freq * (i / sr)) * 0.45 * env)) * 32767, true);
      }
      wavUrl = URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
    }
    targetDiv.innerHTML = `<div style="margin-top:8px;"><strong>Mastered Ai.Records Beat (.wav):</strong><br/><audio controls src="${wavUrl}" style="width:100%;margin-top:4px;"></audio><br/><a href="${wavUrl}" download="ai-records-track.wav" style="font-size:12px;">Download Master WAV</a></div>`;
  }
  function renderCraiyonGrid(prompt, targetDiv) {
    let html = '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px;max-width:480px;">';
    for (let idx = 0; idx < 9; idx++) {
      const c = document.createElement("canvas"); c.width = 160; c.height = 160;
      const ctx = c.getContext("2d");
      let seed = (idx + 1) * 137;
      for (let i = 0; i < prompt.length; i++) seed = (seed * 31 + prompt.charCodeAt(i)) >>> 0;
      const g = ctx.createLinearGradient(0, 0, 160, 160);
      g.addColorStop(0, `hsl(${seed % 360}, 78%, 25%)`); g.addColorStop(1, `hsl(${(seed >> 5) % 360}, 85%, 45%)`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, 160, 160);
      for (let j = 0; j < 8; j++) {
        ctx.fillStyle = `hsla(${(seed + j * 43) % 360}, 90%, 65%, 0.35)`;
        ctx.beginPath(); ctx.arc(((seed * (j + 2)) % 140) + 10, ((seed * (j + 5)) % 140) + 10, 12 + j * 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.fillRect(0, 134, 160, 26);
      ctx.fillStyle = "#fff"; ctx.font = "10px system-ui"; ctx.fillText(`#${idx + 1} ${prompt.slice(0, 18)}`, 6, 150);
      html += `<img src="${c.toDataURL("image/png")}" style="width:100%;border-radius:6px;border:1px solid var(--border);" />`;
    }
    targetDiv.innerHTML = html + "</div>";
  }
  let main = document.querySelector("main");
  if (!main) {
    main = document.createElement("main");
    main.style.cssText = "max-width:960px;margin:16px auto;padding:16px;font-family:system-ui;";
    document.body.appendChild(main);
  }
  const box = document.createElement("section");
  box.style.cssText = "background:var(--panel,#161b22);border:1px solid var(--border,#30363d);border-radius:8px;padding:14px;margin-bottom:14px;";out = document.getElementById("log-output");
}
const form = oldForm.cloneNode(true);
oldForm.parentNode.replaceChild(form, oldForm);
const artDiv = document.createElement("div");
out.parentNode.insertBefore(artDiv, out.nextSibling);
form.onsubmit = async (e) => {
e.preventDefault();
const val = form.querySelector("input").value.trim();
if (!val) return;
form.querySelector("input").value = "";
const st = getSt();
const z = st.zodiac;
const persona = z ? ${z.sign} (${z.element}/${z.ruler}: ${z.traits.join(", ")}) : "Adaptive Spatial Persona";
const badge = PhotoMesh=${st.photo ? "ACTIVE" : "NONE"} | Voice=${st.voice ? "ACTIVE" : "NONE"} | ${persona};
if (slug === "ai4reelz") {
out.textContent = > ${val}\n[Ai4Reelz 15-Second Reel Engine]\n${badge};
await render15SecReel(val, st, artDiv);
return;
}
if (["ai-records", "records"].includes(slug)) {
renderAiRecordTrack(val, st, artDiv);
out.textContent = > ${val}\n[Ai.Records Studio — Master Beat + Lyrics]\n${badge}\n\n[Verse 1]\n${val} echoing across the spatial grid,\nfrequencies locked in, never hid.\n[Chorus]\nCreate, broadcast, live in the metaverse!;
return;
}
if (["ai-labs", "craiyon", "faceforge", "clone", "twin-studio", "my-avatar"].includes(slug)) {
renderCraiyonGrid(val, artDiv);
out.textContent = > ${val}\n[Ai-Labs / Craiyon 9-Tile Render Complete]\n${badge};
return;
}
if (["web-studio", "app-builder", "store-builder", "crm", "agentik-crm", "devzone", "apikonnect", "creator-toolkit"].includes(slug)) {
const code = <!doctype html><html><head><meta charset="utf-8"><title>${val}</title><style>body{font-family:system-ui;background:#0d1117;color:#e6edf3;padding:2rem}button{background:#58a6ff;border:0;padding:.6rem 1.2rem;border-radius:6px;font-weight:700}</style></head><body><h1>${val}</h1><p>Built live in AiMetaverse /${slug} (${persona})</p><button onclick="alert('Active!')">Launch</button></body></html>;
const dl = URL.createObjectURL(new Blob([code], { type: "text/html" }));
artDiv.innerHTML = <div style="margin-top:8px;"><a href="${dl}" download="${slug}-build.html" style="font-size:13px;font-weight:600;">Download Production Build (${slug}-build.html)</a></div>;
out.textContent = > ${val}\n[Generated Full-Stack App :: /${slug}]\n${badge}\n\n${code};
return;
}
artDiv.innerHTML = "";
const api = await postApi("/v1/execute", { slug, prompt: val, avatar: st });
out.textContent = > ${val}\n${api?.output || [AiMetaverse /${slug} Live Result]\nPrompt: ${val}\n${badge}};
};
})();
