(() => {
  const API = "http://localhost:8088";
  const KEY = "aimv:spatial:avatar:v2";
  const slug = location.pathname.split("/").filter(Boolean).pop() || "hub";

  const SIGNS = [
    [1, 20, "Capricorn", "Earth", "Saturn", ["disciplined", "strategic", "architectural"]],
    [2, 19, "Aquarius", "Air", "Uranus", ["visionary", "systemic", "inventive"]],
    [3, 21, "Pisces", "Water", "Neptune", ["intuitive", "empathic", "imaginative"]],
    [4, 20, "Aries", "Fire", "Mars", ["pioneering", "decisive", "kinetic"]],
    [5, 21, "Taurus", "Earth", "Venus", ["grounded", "tactile", "steadfast"]],
    [6, 21, "Gemini", "Air", "Mercury", ["articulate", "adaptive", "curious"]],
    [7, 23, "Cancer", "Water", "Moon", ["protective", "perceptive", "memory-driven"]],
    [8, 23, "Leo", "Fire", "Sun", ["expressive", "magnetic", "creative"]],
    [9, 23, "Virgo", "Earth", "Mercury", ["analytical", "precise", "methodical"]],
    [10, 23, "Libra", "Air", "Venus", ["harmonizing", "aesthetic", "diplomatic"]],
    [11, 22, "Scorpio", "Water", "Pluto", ["intense", "transformative", "deep"]],
    [12, 22, "Sagittarius", "Fire", "Jupiter", ["expansive", "philosophical", "candid"]],
    [12, 32, "Capricorn", "Earth", "Saturn", ["disciplined", "strategic", "architectural"]],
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

  function makeArtifact(mod, prompt, st) {
    const z = st.zodiac;
    const persona = z ? `${z.sign} (${z.element}/${z.ruler}: ${z.traits.join(", ")})` : "Adaptive Spatial Persona";
    const badge = `PhotoMesh=${st.photo ? "ACTIVE" : "NONE"} | Voice=${st.voice ? "ACTIVE" : "NONE"} | ${persona}`;

    if (["ai-labs", "craiyon", "ai4reelz", "faceforge", "clone", "twin-studio", "my-avatar"].includes(mod)) {
      const c = document.createElement("canvas");
      c.width = 480; c.height = 270;
      const ctx = c.getContext("2d");
      let seed = 0;
      for (let i = 0; i < prompt.length; i++) seed = (seed * 31 + prompt.charCodeAt(i)) >>> 0;
      const g = ctx.createLinearGradient(0, 0, 480, 270);
      g.addColorStop(0, `hsl(${seed % 360}, 75%, 24%)`);
      g.addColorStop(1, `hsl(${(seed >> 6) % 360}, 80%, 36%)`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, 480, 270);
      ctx.fillStyle = "#fff"; ctx.font = "bold 15px system-ui";
      ctx.fillText(`AiMetaverse /${mod} Render`, 20, 40);
      ctx.font = "13px system-ui"; ctx.fillText(prompt.slice(0, 52), 20, 68);
      const url = c.toDataURL("image/png");
      return { text: `[Spatial Visual Output :: /${mod}]\n${badge}`, html: `<img src="${url}" style="max-width:100%;border-radius:8px;margin-top:8px;"/><br/><a href="${url}" download="${mod}.png">Download PNG</a>` };
    }
    if (["ai-records", "records", "voice-studio", "voice-lipsync", "commz", "telemarketers"].includes(mod)) {
      if ("speechSynthesis" in window) { window.speechSynthesis.cancel(); window.speechSynthesis.speak(new SpeechSynthesisUtterance(prompt)); }
      return { text: `[Spatial Voice & Lyrics :: /${mod}]\n${badge}\n\nVerse: ${prompt}\nChorus: Broadcast live across AiMetaverse!`, html: st.voice ? `<audio controls src="${st.voice}" style="width:100%;margin-top:8px;"></audio>` : "" };
    }
    return { text: `[AiMetaverse /${mod} Result]\nPrompt: ${prompt}\n${badge}`, html: "" };
  }

  let main = document.querySelector("main");
  if (!main) {
    main = document.createElement("main");
    main.style.cssText = "max-width:960px;margin:16px auto;padding:16px;font-family:system-ui;";
    document.body.appendChild(main);
  }

  const box = document.createElement("section");
  box.innerHTML = `
    <h2>Spatial Avatar Identity & Live Sensor Studio</h2>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;margin-top:8px;">
      <div style="border:1px solid var(--border);border-radius:8px;padding:10px;">
        <strong>1. Spatial Photo</strong><br/>
        <input id="aimv-photo" type="file" accept="image/*" capture="user" style="margin-top:6px;font-size:12px;" />
        <div id="aimv-orb-wrap" style="margin-top:8px;min-height:96px;display:flex;align-items:center;justify-content:center;border:1px dashed var(--border);border-radius:8px;"></div>
      </div>
      <div style="border:1px solid var(--border);border-radius:8px;padding:10px;">
        <strong>2. Avatar Voice Print</strong><br/>
        <button id="aimv-rec" type="button" style="margin-top:6px;padding:4px 10px;font-size:12px;">Record Mic</button>
        <input id="aimv-aud" type="file" accept="audio/*" style="margin-top:6px;font-size:12px;" />
        <audio id="aimv-play" controls style="display:none;width:100%;height:30px;margin-top:6px;"></audio>
      </div>
      <div style="border:1px solid var(--border);border-radius:8px;padding:10px;">
        <strong>3. Birthday & Zodiac</strong><br/>
        <input id="aimv-dob" type="date" style="margin-top:6px;padding:4px;font-size:12px;" />
        <button id="aimv-bind" type="button" style="padding:4px 10px;font-size:12px;">Bind</button>
        <div id="aimv-zout" class="muted" style="font-size:12px;margin-top:6px;"></div>
      </div>
    </div>`;
  main.insertBefore(box, main.children[1] || null);

  const showOrb = (u) => { if (u) document.getElementById("aimv-orb-wrap").innerHTML = `<img src="${u}" style="width:92px;height:92px;border-radius:50%;object-fit:cover;box-shadow:0 0 18px rgba(56,189,248,0.6);"/>`; };
  const showAud = (u) => { if (u) { const p = document.getElementById("aimv-play"); p.src = u; p.style.display = "block"; } };
  const showZod = (z) => { if (z) { document.getElementById("aimv-dob").value = z.birthday; document.getElementById("aimv-zout").innerHTML = `<b>${z.sign}</b> (${z.element}/${z.ruler}): ${z.traits.join(", ")}`; } };

  const init = getSt();
  showOrb(init.photo); showAud(init.voice); showZod(init.zodiac);

  document.getElementById("aimv-photo").onchange = (e) => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => { setSt({ photo: r.result }); showOrb(r.result); postApi("/v1/avatar/photo", { image_data: r.result }); }; r.readAsDataURL(f);
  };
  document.getElementById("aimv-aud").onchange = (e) => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => { setSt({ voice: r.result }); showAud(r.result); postApi("/v1/avatar/voice", { audio_data: r.result }); }; r.readAsDataURL(f);
  };
  let rec = null, chunks = [];
  document.getElementById("aimv-rec").onclick = async () => {
    if (rec && rec.state === "recording") { rec.stop(); return; }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunks = []; rec = new MediaRecorder(s);
      rec.ondataavailable = (ev) => chunks.push(ev.data);
      rec.onstop = () => {
        s.getTracks().forEach((t) => t.stop());
        const r = new FileReader(); r.onload = () => { setSt({ voice: r.result }); showAud(r.result); postApi("/v1/avatar/voice", { audio_data: r.result }); };
        r.readAsDataURL(new Blob(chunks, { type: "audio/webm" }));
      };
      rec.start();
    } catch {}
  };
  document.getElementById("aimv-bind").onclick = () => {
    const z = calcZodiac(document.getElementById("aimv-dob").value);
    if (z) { setSt({ zodiac: z }); showZod(z); postApi("/v1/avatar/birthday", { birthday: z.birthday }); }
  };

  const oldForm = document.getElementById("run-form");
  const out = document.getElementById("log-output");
  if (oldForm && out) {
    const form = oldForm.cloneNode(true);
    oldForm.parentNode.replaceChild(form, oldForm);
    const artDiv = document.createElement("div");
    out.parentNode.insertBefore(artDiv, out.nextSibling);
    form.onsubmit = async (e) => {
      e.preventDefault();
      const val = form.querySelector("input").value.trim();
      if (!val) return;
      const st = getSt();
      const local = makeArtifact(slug, val, st);
      artDiv.innerHTML = local.html;
      const api = await postApi("/v1/execute", { slug, prompt: val, avatar: st });
      out.textContent = `> ${val}\n${api?.output || local.text}`;
      form.querySelector("input").value = "";
    };
  }
})();
