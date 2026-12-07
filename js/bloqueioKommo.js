const KOMMO_SERVER = "https://kommo-server-9f1243cbe450.herokuapp.com";
console.log("[bloqueioKommo] script carregado ✓");

function verificarBloqueioKommo() {
  const tipoUsuario = localStorage.getItem("usuarioTipo") || "(não definido)";
  const idProposta  = new URLSearchParams(window.location.search).get("id");
  console.log(`[kommo-lock] usuarioTipo: ${tipoUsuario} | idProposta: ${idProposta}`);

  // Perfis sem travas (Ajustes → Perfis); padrão: admin e gestor
  const isSuperUser = (window.Permissoes ? window.Permissoes.pode("semTravas") : (tipoUsuario === "admin" || tipoUsuario === "gestor"));
  if (!idProposta) {
    console.warn("[kommo-lock] ID da proposta não encontrado na URL.");
    return;
  }

  // Pedidos de desbloqueio por etapa (decididos pelo aprovador definido em Ajustes)
  const API_APROV = "https://ulhoa-0a02024d350a.herokuapp.com/api/aprovacoes-valor";
  // Espera no máximo 4s: se a API demorar, o bloqueio por etapa não pode atrasar
  function buscarAprovacoesEtapa() {
    const busca = fetch(`${API_APROV}?propostaId=${idProposta}&tipo=etapa`)
      .then(r => r.ok ? r.json() : [])
      .catch(() => []);
    const limite = new Promise(resolve => setTimeout(() => resolve([]), 4000));
    return Promise.race([busca, limite]);
  }

  function mostrarBanner(bloqueado, nomeEtapa, bloquearPdfs, liberadoPor) {
    const existente = document.getElementById("aviso-bloqueio-kommo");
    if (existente) existente.remove();
    const aviso = document.createElement("div");
    aviso.id = "aviso-bloqueio-kommo";
    if (bloqueado) {
      const detalhe = bloquearPdfs ? "ajustes e PDFs bloqueados" : "ajustes bloqueados · PDFs liberados";
      aviso.innerHTML = `
        <div style="background:#fee2e2;color:#991b1b;border:1px solid #fca5a5;padding:14px 18px;border-radius:10px;margin-bottom:16px;font-weight:700;font-size:14px;">
          🔒 Orçamento bloqueado — etapa: <strong>${nomeEtapa}</strong>
          <span style="font-weight:400;font-size:12px;margin-left:8px;">(${detalhe})</span>
        </div>`;
    } else {
      aviso.innerHTML = `
        <div style="background:#dcfce7;color:#166534;border:1px solid #86efac;padding:14px 18px;border-radius:10px;margin-bottom:16px;font-weight:700;font-size:14px;">
          🔓 ${liberadoPor ? "Etapa desbloqueada" : "Etapa sem bloqueio"} — etapa: <strong>${nomeEtapa}</strong>
          ${liberadoPor ? `<span style="font-weight:400;font-size:12px;margin-left:8px;">(${liberadoPor})</span>` : ""}
        </div>`;
    }
    const main = document.querySelector("main") || document.body;
    main.insertBefore(aviso, main.firstChild);
  }

  function aplicarBloqueio(bloquearPdfs, apenasVisual = false) {
    const idsLivres = new Set(["btn-pedido-finalizado", "btn-folha-projeto"]);
    const idsPdf = ["btn-visualizar-proposta", "btn-folhas-impressao"];
    if (!bloquearPdfs) {
      idsPdf.forEach(id => idsLivres.add(id));
    }

    if (!apenasVisual) {
      document.querySelectorAll("input, select, textarea, button").forEach(el => {
        if (idsLivres.has(el.id)) return;
        el.disabled = true;
        el.setAttribute("readonly", "readonly");
        el.style.pointerEvents = "none";
        el.style.opacity = "0.85";
        el.style.cursor = "not-allowed";
      });
      document.querySelectorAll('[contenteditable="true"]').forEach(el => {
        el.setAttribute("contenteditable", "false");
        el.style.pointerEvents = "none";
        el.style.opacity = "0.85";
      });
      document.querySelectorAll("[onclick]").forEach(el => {
        if (idsLivres.has(el.id)) return;
        el.dataset.onclickOriginal = el.getAttribute("onclick") || "";
        el.removeAttribute("onclick");
      });
    }

    // Aplica badge nos botões de PDF conforme estado
    idsPdf.forEach(id => {
      const btn = document.getElementById(id);
      if (!btn) return;
      if (bloquearPdfs) {
        btn.classList.add("btn-bloqueado");
        btn.classList.remove("btn-pdf-livre");
      } else {
        btn.classList.remove("btn-bloqueado");
        btn.classList.add("btn-pdf-livre");
        btn.style.pointerEvents = "";
        btn.style.opacity = "";
        btn.style.cursor = "";
        btn.disabled = false;
      }
    });
  }

  // Data Pedido Assinado = campo "Contrato Assinado" da Kommo, mesmo que o PDV tenha salvo outra.
  // O campo fica só leitura e o salvar grava esta data por cima da anterior.
  // preencher.js usa window._kommoContratoAssinado se a proposta carregar depois do lead.
  function aplicarContratoAssinado(data) {
    window._kommoContratoAssinado = data;
    const el = document.getElementById("dataPedidoAssinado");
    if (el) {
      el.value = data;
      el.dataset.valorOriginal = data;
      el.readOnly = true;
      el.style.background = "#f3f3f3";
      el.title = "Vem do campo \"Contrato Assinado\" da Kommo";
    }
    document.querySelectorAll('.tab-pane input[name="dataPedidoAssinado"]').forEach(inp => { inp.value = data; });
    window.atualizarPrazosPDV?.();
  }


  // Dados atuais do card da Kommo (endereços, origem e datas do acompanhamento): ao abrir a
  // proposta valem estes, não os salvos no PDV. A tela mostra, e o PDV grava uma vez (só os
  // campos que mudaram), o que também avisa o app de produção (authFetch.js).
  // preencher.js chama window._kommoAplicarCampos de novo se a proposta carregar depois do lead.
  let _kommoGravado = false;
  function aplicarCamposKommo(campos) {
    window._kommoCampos = campos;
    window._kommoAplicarCampos = () => preencherTelaComKommo(window._kommoCampos);
    preencherTelaComKommo(campos);
    gravarKommoNoPdv(campos);
  }

  function preencherTelaComKommo(campos) {
    if (!campos) return;
    const temObra = Object.keys(campos).some(k => /Obra$/.test(k) && k !== "dataLiberacaoObra");
    if (temObra && !document.getElementById("ruaObra") && typeof criarCamposEnderecoObra === "function") {
      try { criarCamposEnderecoObra(); } catch (_) {}
    }
    for (const [chave, valor] of Object.entries(campos)) {
      if (chave === "dataPedidoAssinado") continue; // aplicarContratoAssinado cuida dele
      const el = document.getElementById(chave);
      if (!el || valor == null || valor === "") continue;
      if (el.tagName === "SELECT" && ![...el.options].some(o => (o.value || o.text) === valor)) continue;
      if (el.value === valor) continue;
      el.value = valor;
      el.title = "Atualizado com o card da Kommo";
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }
    // "Assinatura Projeto" da Kommo → "Assinatura do projeto" (Datas de referência) dos itens
    // que ainda não têm data. Item com data própria fica como está.
    if (campos.dataProjetoAssinado) {
      let mexeu = false;
      document.querySelectorAll('input[name="dataAssinaturaCliente"]').forEach(inp => {
        if (inp.value) return;
        inp.value = campos.dataProjetoAssinado;
        inp.title = "Assinatura Projeto do card da Kommo";
        mexeu = true;
      });
      if (mexeu) window.atualizarPrazosPDV?.();
    }
  }

  async function gravarKommoNoPdv(campos) {
    if (_kommoGravado || !campos || !Object.keys(campos).length) return;
    _kommoGravado = true;
    const url = `https://ulhoa-0a02024d350a.herokuapp.com/api/propostas/${idProposta}`;
    const tk = localStorage.getItem("accessToken") || localStorage.getItem("token") || "";
    const headers = { "Content-Type": "application/json", ...(tk ? { Authorization: "Bearer " + tk } : {}) };
    try {
      const r = await fetch(url, { headers });
      if (!r.ok) throw new Error("PDV respondeu " + r.status);
      const proposta = await r.json();
      const cf = proposta.camposFormulario = proposta.camposFormulario || {};
      const mudou = Object.entries(campos).filter(([k, v]) => v && String(cf[k] ?? "") !== String(v));
      // Itens sem "Assinatura do projeto" recebem a Assinatura Projeto do card
      let itensProjeto = 0;
      if (campos.dataProjetoAssinado) {
        (proposta.grupos || []).forEach(g => {
          if (!g.parametros || typeof g.parametros !== "object" || g.parametros.dataAssinaturaCliente) return;
          g.parametros.dataAssinaturaCliente = campos.dataProjetoAssinado;
          itensProjeto++;
        });
      }
      if (itensProjeto) mudou.push(["itens: dataAssinaturaCliente", `${campos.dataProjetoAssinado} (${itensProjeto} item(ns))`]);
      if (!mudou.length) { console.log("[kommo-dados] PDV já está igual à Kommo."); return; }
      mudou.forEach(([k, v]) => { if (!k.startsWith("itens:")) cf[k] = v; });
      // Os itens guardam uma cópia da data do contrato (o app de produção usa no prazo)
      if (campos.dataPedidoAssinado) {
        (proposta.grupos || []).forEach(g => {
          if (g.parametros && typeof g.parametros === "object") g.parametros.dataPedidoAssinado = campos.dataPedidoAssinado;
        });
      }
      const put = await fetch(url, { method: "PUT", headers, body: JSON.stringify(proposta) });
      if (!put.ok) throw new Error("PDV recusou a gravação: " + put.status);
      console.log("[kommo-dados] PDV atualizado com a Kommo:", Object.fromEntries(mudou));
    } catch (e) {
      _kommoGravado = false;
      console.warn("[kommo-dados] Não foi possível gravar os dados da Kommo no PDV:", e.message);
    }
  }

  function checar() {
    const cfgServer = window.CFgAPI?.obter()?.travamentoKommo;
    const cfgKommo = (cfgServer && Object.keys(cfgServer).length)
      ? cfgServer
      : (() => { try { return JSON.parse(localStorage.getItem("cfg_travamento_kommo")) || {}; } catch { return {}; } })();

    const cfgOmieServer = window.CFgAPI?.obter()?.omieEtapas;
    const cfgOmie = (cfgOmieServer && Object.keys(cfgOmieServer).length)
      ? cfgOmieServer
      : (() => { try { return JSON.parse(localStorage.getItem("cfg_omie_etapas")) || {}; } catch { return {}; } })();

    const cfgBotoesServer = window.CFgAPI?.obter()?.botoesKommo;
    const cfgBotoes = (cfgBotoesServer && Object.keys(cfgBotoesServer).length)
      ? cfgBotoesServer
      : (() => { try { return JSON.parse(localStorage.getItem("cfg_botoes_kommo")) || {}; } catch { return {}; } })();

    const cfgModServer = window.CFgAPI?.obter()?.travamentoModificacoes;
    const cfgModificacoes = (cfgModServer && Object.keys(cfgModServer).length)
      ? cfgModServer
      : (() => { try { return JSON.parse(localStorage.getItem("cfg_travamento_modificacoes")) || {}; } catch { return {}; } })();

    const token = localStorage.getItem("accessToken") || "";

    Promise.all([
      fetch(`${KOMMO_SERVER}/proposta/${idProposta}/lead`, { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.ok ? r.json() : null),
      buscarAprovacoesEtapa(),
    ])
    .then(([lead, aprovacoes]) => {
      if (!lead) { console.warn("[kommo-lock] Lead não encontrado."); return; }
      console.log("[kommo-lock] Resposta do lead:", lead);

      if ("contratoAssinado" in lead) aplicarContratoAssinado(lead.contratoAssinado || "");
      if (lead.camposPdv) aplicarCamposKommo(lead.camposPdv);

      const statusId = String(lead.status_id);
      const nomeEtapa = lead.nomeEtapa || statusId;
      window._kommoStatusAtual = { statusId, nomeEtapa };

      // Liberação aprovada: "sempre" vale em qualquer etapa; "etapa" só nesta etapa
      const liberacao = (aprovacoes || []).find(a => a.status === "aprovado" &&
        (a.modo === "sempre" || (a.modo === "etapa" && String(a.statusId) === statusId))) || null;
      const liberado = !!liberacao && !isSuperUser;

      const tipoBloqueio = liberado ? false : cfgKommo[statusId]; // false | "ajustes" | "tudo"
      const bloqueado    = tipoBloqueio === "ajustes" || tipoBloqueio === "tudo";
      const bloquearPdfs = tipoBloqueio === "tudo";
      console.log(`[kommo-lock] Etapa: ${nomeEtapa} (${statusId}) — tipo: ${tipoBloqueio || "livre"}${liberado ? " (liberado por aprovação)" : ""}`);
      console.log("[kommo-lock] Config travamentoKommo:", cfgKommo);

      const liberadoPor = liberado
        ? `liberado por ${liberacao.aprovador || "aprovador"} · ${liberacao.modo === "sempre" ? "em qualquer etapa" : "nesta etapa"}`
        : "";
      mostrarBanner(bloqueado, nomeEtapa, bloquearPdfs, liberadoPor);
      if (bloqueado) aplicarBloqueio(bloquearPdfs, isSuperUser);

      // Estado para o botão flutuante de desbloqueio (desbloqueioFlutuante.js)
      const botoesTravados = (cfgBotoes[statusId] && typeof cfgBotoes[statusId] === "object")
        ? Object.values(cfgBotoes[statusId]).some(Boolean) : false;
      const ultima = (aprovacoes || []).find(a => a.status !== "cancelado");
      window._kommoBloqueio = {
        statusId, nomeEtapa,
        travado: !isSuperUser && !liberado && (bloqueado || !!cfgModificacoes[statusId] || botoesTravados),
        liberacao,
        pendente: (aprovacoes || []).find(a => a.status === "pendente") || null,
        negado: ultima?.status === "negado" ? ultima : null,
      };
      document.dispatchEvent(new CustomEvent("kommo-bloqueio:atualizado"));

      // Bloqueia botão "Salvar Proposta" conforme config de modificação
      if (cfgModificacoes[statusId] && !isSuperUser && !liberado) {
        const btnEditar = document.getElementById("btn-editar");
        if (btnEditar) {
          btnEditar.disabled = true;
          btnEditar.style.pointerEvents = "none";
          btnEditar.style.opacity = "0.6";
          btnEditar.style.cursor = "not-allowed";
          btnEditar.title = "Modificações bloqueadas nesta etapa";
        }
      }

      // Controla botão "Enviar para Omie" conforme permissão da etapa
      const omiePermitido = !!cfgOmie[statusId];
      const btnOmie = document.getElementById("btn-gerar-pedido");
      if (btnOmie) {
        if (omiePermitido) {
          btnOmie.style.display = "";
          btnOmie.disabled = false;
          btnOmie.style.pointerEvents = "";
          btnOmie.style.opacity = "";
          btnOmie.style.cursor = "";
          btnOmie.removeAttribute("readonly");
          btnOmie.classList.remove("btn-bloqueado");
          // "Bloqueia campos" (aplicarBloqueio) tira o onclick de todos os botões: devolve o do Omie
          if (!btnOmie.getAttribute("onclick") && btnOmie.dataset.onclickOriginal) {
            btnOmie.setAttribute("onclick", btnOmie.dataset.onclickOriginal);
          }
        } else {
          btnOmie.style.display = "none";
        }
      }

      // Bloqueio por botão PDF individual
      const botoesEtapa = (!liberado && cfgBotoes[statusId] && typeof cfgBotoes[statusId] === "object") ? cfgBotoes[statusId] : {};
      const TODOS_BOTOES_PDF = [
        "btn-visualizar-proposta",
        "btn-folhas-impressao",
        "btn-folha-ordem-servico",
        "btn-etapas-processo",
        "btn-historico-producao",
      ];
      // As folhas do popup "Folhas de Impressão" só existem com ele aberto: o popup chama de novo
      const aplicarPdfsEtapa = () => TODOS_BOTOES_PDF.forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        if (botoesEtapa[id]) {
          el.classList.add("btn-bloqueado");
          el.classList.remove("btn-pdf-livre");
          if (!isSuperUser) {
            el.disabled = true;
            el.style.pointerEvents = "none";
            el.style.opacity = "0.85";
            el.style.cursor = "not-allowed";
          }
        } else {
          el.classList.remove("btn-bloqueado");
          if (!el.classList.contains("btn-pdf-livre")) {
            el.classList.add("btn-pdf-livre");
          }
          el.style.pointerEvents = "";
          el.style.opacity = "";
          el.style.cursor = "";
          el.disabled = false;
        }
      });
      window._kommoAplicarPdfs = aplicarPdfsEtapa;
      aplicarPdfsEtapa();
    })
    .catch(e => console.warn("[kommo-lock] Erro ao verificar etapa:", e.message));
  }

  checar();
  document.addEventListener("cfgapi:pronto", () => checar(), { once: true });
}
