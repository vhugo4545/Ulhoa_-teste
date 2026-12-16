// ── Listagem de propostas › botão "Marcações" ──────────────────────────────────────
// Abre uma janela com os ambientes da proposta, os produtos de cada ambiente e as características
// (Ao ar livre, Formato). Cada clique grava na hora pelo mesmo caminho da aba "Características"
// do editor (app de produção /api/caracteristicas): grava no PDV, atualiza a Produção e guarda o histórico.
(function () {
  const API_PDV = "https://ulhoa-0a02024d350a.herokuapp.com/api/propostas/";
  const API_CARAC = "https://app-producao-b843a894d7ea.herokuapp.com/api/caracteristicas/";
  const CAMPOS = window.CARACTERISTICAS_PRODUTO || [
    { campo: "aoArLivre", rotulo: "Ao ar livre", opcoes: [
      { v: "sim", t: "Sim" }, { v: "nao", t: "Não (coberta)" }, { v: "parte", t: "Parte e parte" }] },
    { campo: "formato", rotulo: "Formato", opcoes: [
      { v: "reta", t: "Reta" }, { v: "inclinada", t: "Inclinada" }, { v: "parte", t: "Parte reta e parte inclinada" }] },
  ];
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const token = () => localStorage.getItem("token") || localStorage.getItem("accessToken") || "";

  const CSS = `
  #mk-ov{position:fixed;inset:0;z-index:3000;background:rgba(15,23,42,.45);display:flex;align-items:center;justify-content:center;padding:16px;font-family:inherit}
  #mk-box{width:880px;max-width:100%;max-height:90vh;display:flex;flex-direction:column;background:#fff;border-radius:14px;box-shadow:0 18px 50px rgba(0,0,0,.28);font-size:13px;color:#0f172a}
  #mk-box .mk-h{padding:14px 18px;border-bottom:1px solid #e2e8f0;display:flex;align-items:flex-start;gap:12px}
  #mk-box .mk-h b{font-size:15px}
  #mk-box .mk-sub{color:#64748b;margin-top:2px}
  #mk-box .mk-x{margin-left:auto;border:0;background:none;font-size:22px;line-height:1;color:#64748b;cursor:pointer}
  #mk-box .mk-corpo{overflow:auto;padding:6px 18px 16px}
  #mk-box .mk-amb{margin-top:14px;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden}
  #mk-box .mk-amb-h{background:#f1f5f9;padding:9px 12px;display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px}
  #mk-box .mk-amb-h .mk-nome{font-weight:700;font-size:13px;text-transform:uppercase;letter-spacing:.03em;margin-right:auto}
  #mk-box .mk-todos{display:flex;align-items:center;gap:4px;color:#475569;font-size:12px}
  #mk-box .mk-todos select{font-size:12px;padding:2px 4px;border:1px solid #cbd5e1;border-radius:6px;background:#fff}
  #mk-box .mk-prod{padding:10px 12px;border-top:1px solid #f1f5f9;display:grid;grid-template-columns:minmax(160px,1fr) auto;gap:6px 16px;align-items:start}
  #mk-box .mk-prod-n{font-weight:600}
  #mk-box .mk-prod-n small{display:block;font-weight:400;color:#94a3b8}
  #mk-box .mk-linhas{display:flex;flex-direction:column;gap:5px}
  #mk-box .mk-linha{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
  #mk-box .mk-rot{width:78px;color:#64748b;font-size:12px}
  #mk-box .mk-op{border:1px solid #cbd5e1;background:#fff;color:#0f172a;border-radius:7px;padding:3px 10px;font-size:12px;cursor:pointer}
  #mk-box .mk-op:hover{border-color:#1e293b}
  #mk-box .mk-op.on{background:#1e293b;border-color:#1e293b;color:#fff;font-weight:600}
  #mk-box .mk-op:disabled{opacity:.55;cursor:wait}
  #mk-box .mk-falta{color:#b45309;font-size:11px;font-weight:600}
  #mk-box .mk-p{padding:30px;text-align:center;color:#64748b}
  #mk-box .mk-rod{padding:10px 18px;border-top:1px solid #e2e8f0;display:flex;align-items:center;gap:10px;color:#475569}
  #mk-box .mk-rod button{margin-left:auto;border:0;background:#1e293b;color:#fff;border-radius:8px;padding:7px 16px;cursor:pointer}
  #mk-aviso{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:3100;color:#fff;padding:9px 16px;border-radius:10px;font-size:13px;box-shadow:0 6px 20px rgba(0,0,0,.2);max-width:90vw}
  @media (max-width:640px){#mk-box .mk-prod{grid-template-columns:1fr}}`;

  function aviso(txt, erro) {
    document.getElementById("mk-aviso")?.remove();
    const d = document.createElement("div");
    d.id = "mk-aviso"; d.textContent = txt; d.style.background = erro ? "#b91c1c" : "#1e293b";
    document.body.appendChild(d);
    setTimeout(() => d.remove(), erro ? 6000 : 2200);
  }

  let estado = null;   // { id, grupos }

  function faltam() {
    let n = 0;
    estado.grupos.forEach(g => CAMPOS.forEach(c => { if (!g.parametros?.[c.campo]) n++; }));
    return n;
  }

  function render() {
    const box = document.getElementById("mk-box");
    if (!box || !estado) return;
    const porAmb = new Map();
    estado.grupos.forEach((g, i) => {
      const amb = String(g.ambiente || "").trim() || "Sem ambiente";
      if (!porAmb.has(amb)) porAmb.set(amb, []);
      porAmb.get(amb).push(i);
    });
    const corpo = box.querySelector(".mk-corpo");
    if (!estado.grupos.length) { corpo.innerHTML = '<div class="mk-p">Esta proposta ainda não tem produtos salvos.</div>'; }
    else corpo.innerHTML = [...porAmb].map(([amb, idx], a) => `
      <div class="mk-amb">
        <div class="mk-amb-h"><span class="mk-nome">${esc(amb)} <small style="font-weight:400;color:#64748b;text-transform:none">· ${idx.length} produto${idx.length > 1 ? "s" : ""}</small></span>
          ${idx.length > 1 ? CAMPOS.map(c => `<label class="mk-todos">${esc(c.rotulo)} em todos:
            <select data-amb="${a}" data-campo="${c.campo}"><option value="">escolher…</option>${c.opcoes.map(o => `<option value="${o.v}">${esc(o.t)}</option>`).join("")}</select></label>`).join("") : ""}
        </div>
        ${idx.map(i => {
          const g = estado.grupos[i];
          const falta = CAMPOS.filter(c => !g.parametros?.[c.campo]).length;
          return `<div class="mk-prod">
            <div class="mk-prod-n">${esc(g.nome || "Produto")}<small>Item ${i + 1}${falta ? ` · <span class="mk-falta">falta preencher</span>` : ""}</small></div>
            <div class="mk-linhas">${CAMPOS.map(c => `<div class="mk-linha"><span class="mk-rot">${esc(c.rotulo)}</span>
              ${c.opcoes.map(o => `<button type="button" class="mk-op${g.parametros?.[c.campo] === o.v ? " on" : ""}" data-g="${i}" data-campo="${c.campo}" data-v="${o.v}">${esc(o.t)}</button>`).join("")}</div>`).join("")}</div>
          </div>`;
        }).join("")}
      </div>`).join("");
    corpo.querySelectorAll("select[data-amb]").forEach(s => { s._idx = [...porAmb.values()][+s.dataset.amb]; });
    const n = faltam();
    box.querySelector(".mk-status").innerHTML = n ? `<span class="mk-falta">${n} marcaç${n > 1 ? "ões" : "ão"} por preencher</span>` : "Tudo marcado ✓";
  }

  async function gravar(lista) {
    // lista: [{ grupo, campo, valor }]
    const mud = lista.filter(m => (estado.grupos[m.grupo].parametros?.[m.campo] || "") !== m.valor);
    if (!mud.length) return;
    const btns = document.querySelectorAll("#mk-box .mk-op, #mk-box select");
    btns.forEach(b => { b.disabled = true; });
    try {
      const r = await fetch(API_CARAC + estado.id, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + token() },
        body: JSON.stringify({ mudancas: mud.map(m => ({ grupo: m.grupo, campo: m.campo, valor: m.valor,
          nome: String(estado.grupos[m.grupo].nome || "").trim(), ambiente: String(estado.grupos[m.grupo].ambiente || "").trim() })) }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Não consegui gravar agora. Tente de novo.");
      mud.forEach(m => { const g = estado.grupos[m.grupo]; g.parametros = { ...(g.parametros || {}), [m.campo]: m.valor }; });
      aviso(mud.length > 1 ? `Gravado em ${mud.length} produtos · Produção atualizada` : (mud[0].valor ? "Gravado · Produção atualizada" : "Desmarcado · Produção atualizada"));
    } catch (e) {
      aviso(e.message || "Não consegui gravar agora. Tente de novo.", true);
    } finally {
      render();
    }
  }

  function fechar() {
    document.getElementById("mk-ov")?.remove();
    document.removeEventListener("keydown", tecla);
    estado = null;
  }
  function tecla(e) { if (e.key === "Escape") fechar(); }

  window.abrirMarcacoes = async function (id, titulo) {
    if (!/^[a-f0-9]{24}$/i.test(String(id || ""))) return alert("❌ ID não encontrado.");
    if (!document.getElementById("mk-css")) {
      const st = document.createElement("style"); st.id = "mk-css"; st.textContent = CSS; document.head.appendChild(st);
    }
    fechar();
    const ov = document.createElement("div");
    ov.id = "mk-ov";
    ov.innerHTML = `<div id="mk-box" role="dialog" aria-label="Marcações da proposta">
      <div class="mk-h"><div><b>Marcações</b><div class="mk-sub">${esc(titulo || "")}</div></div>
        <button type="button" class="mk-x" title="Fechar (Esc)">×</button></div>
      <div class="mk-corpo"><div class="mk-p">Carregando produtos…</div></div>
      <div class="mk-rod"><span class="mk-status"></span><button type="button" class="mk-fim">Fechar</button></div></div>`;
    document.body.appendChild(ov);
    document.addEventListener("keydown", tecla);
    ov.addEventListener("click", e => {
      if (e.target === ov || e.target.closest(".mk-x, .mk-fim")) return fechar();
      const b = e.target.closest(".mk-op");
      if (!b || b.disabled) return;
      const g = +b.dataset.g, campo = b.dataset.campo;
      const atual = estado.grupos[g].parametros?.[campo] || "";
      const valor = atual === b.dataset.v ? "" : b.dataset.v;          // clicar de novo desmarca
      if (!valor && !confirm("Desmarcar esta característica?")) return;
      gravar([{ grupo: g, campo, valor }]);
    });
    ov.addEventListener("change", e => {
      const s = e.target.closest("select[data-amb]");
      if (!s || !s.value) return;
      gravar((s._idx || []).map(g => ({ grupo: g, campo: s.dataset.campo, valor: s.value })));
    });
    try {
      const r = await fetch(API_PDV + id, { headers: { Authorization: "Bearer " + token() }, cache: "no-store" });
      if (!r.ok) throw new Error("PDV respondeu " + r.status);
      const p = await r.json();
      if (!document.getElementById("mk-ov")) return;
      estado = { id, grupos: Array.isArray(p.grupos) ? p.grupos : [] };
      render();
    } catch (e) {
      const c = document.querySelector("#mk-box .mk-corpo");
      if (c) c.innerHTML = `<div class="mk-p" style="color:#b91c1c">Não consegui carregar a proposta (${esc(e.message)}). Feche e tente de novo.</div>`;
    }
  };
})();
