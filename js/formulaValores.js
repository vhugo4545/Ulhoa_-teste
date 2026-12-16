function preencherInformacoesProduto(botao, texto, personalizado = false) {
  const wrapper = botao.closest('.informacoes-produto-wrapper');
  const campo = wrapper?.querySelector('textarea[name="informacoesProduto"]');
  if (!campo) return;

  campo.value = personalizado ? "" : texto;
  campo.dataset.valorOriginal = campo.value;

  campo.dispatchEvent(new Event("input", { bubbles: true }));
  campo.dispatchEvent(new Event("change", { bubbles: true }));

  // Personalizado: o prazo conta da "Data personalizada" (a pessoa escolhe a data)
  if (personalizado) {
    definirRefPrazo(botao.closest(".main-container"), "personalizado");
    campo.focus();
  }
}


// ── Botões de "Condição" (aba Prazos): nome e texto vêm de Ajustes → Opções de produto ──
// (window.CFG.opcoesProduto, de configuracoes.js; sem ele, o cache do navegador; sem cache, o padrão)
const _CONDICOES_PADRAO = [
  { label: "Assinatura do cliente",    value: "dias úteis após assinatura do cliente no projeto desse respectivo item." },
  { label: "Instalação da estrutura",  value: "dias úteis após instalação da estrutura desse respectivo item ser finalizada." },
  { label: "Pagamento do(s) vidro(s)", value: "dias úteis após pagamento pelo cliente de todo(s) o(s) vidro(s) desse respectivo item." },
  { label: "Liberação do fornecedor",  value: "dias úteis após liberação/entrega do material pelo fornecedor à Ferreira Ulhoa." },
  { label: "Assinatura do contrato",   value: "dias úteis após assinatura do contrato pelo cliente." },
];
window.opcoesCondicaoPrazo = function () {
  let lista = window.CFG?.opcoesProduto;
  if (!Array.isArray(lista) || !lista.length) {
    try { lista = JSON.parse(localStorage.getItem("ulhoa_cfg_v1"))?.opcoesProduto; } catch { lista = null; }
  }
  return (Array.isArray(lista) && lista.length ? lista : _CONDICOES_PADRAO).filter(o => o && (o.label || o.value));
};
const _escAttrCond = t => String(t ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function _htmlBotoesCondicao() {
  const est = 'class="btn btn-outline-secondary btn-sm text-start px-2" style="font-size:11px;line-height:1.3;"';
  return window.opcoesCondicaoPrazo().map(o =>
    `<button type="button" ${est} data-texto="${_escAttrCond(o.value)}" onclick="preencherInformacoesProduto(this, this.dataset.texto)">${_escAttrCond(o.label || o.value)}</button>`
  ).join("") +
  `<button type="button" class="btn btn-outline-primary btn-sm text-start px-2" style="font-size:11px;line-height:1.3;" onclick="preencherInformacoesProduto(this, '', true)">✏️ Personalizado</button>`;
}
// Quando as opções chegam do servidor depois dos grupos já montados, redesenha os botões
window.atualizarBotoesCondicao = function () {
  document.querySelectorAll(".opcoes-informacoes-produto").forEach(el => { el.innerHTML = _htmlBotoesCondicao(); });
};


// ── Referência do prazo (aba Prazos) ────────────────────────────────────────
// Um marcador por condição; só um fica marcado. Marca sozinho conforme a condição escolhida.
// Cada cartão mostra: data + prazo em dias úteis = data de entrega (sem fins de semana e feriados).
const REFS_PRAZO = [
  { ref: "projeto",       campo: "dataAssinaturaCliente",   curto: "Assinatura do projeto",
    desc: "Assinatura do cliente no projeto (digitada em cada item)",                chave: "assinatura do cliente no projeto" },
  { ref: "instalacao",    campo: "dataInstalacaoEstrutura", curto: "Instalação da estrutura",
    desc: "Instalação da estrutura finalizada (Sistema de Produção)",                chave: "instalacao da estrutura" },
  { ref: "vidros",        campo: "dataPagamentoVidros",     curto: "Último pagamento 100%",
    desc: "Pagamento do(s) vidro(s) / faturamento direto (Produção / Compras)",      chave: "vidro" },
  { ref: "fornecedor",    campo: "dataLiberacaoFornecedor", curto: "Liberação do fornecedor",
    desc: "Liberação/entrega do material pelo fornecedor (Produção / Compras)",      chave: "fornecedor" },
  { ref: "contrato",      campo: "dataPedidoAssinado",      curto: "Assinatura do contrato",
    desc: "Contrato Assinado da Kommo (igual para todos os itens)",                  chave: "assinatura do contrato" },
  { ref: "personalizado", campo: "dataPersonalizada",       curto: "Data personalizada",
    desc: "Escolha a data de partida do prazo (condição personalizada)",             chave: null },
];

// Uma linha por opção: marcador + nome + data. A entrega aparece uma vez, abaixo, para a opção marcada.
function _htmlCardsRefPrazo() {
  const contrato = document.getElementById("dataPedidoAssinado")?.value || "";
  return REFS_PRAZO.map(r => `
        <div class="ref-prazo-card d-flex align-items-center flex-wrap" data-ref="${r.ref}" title="${r.desc}" style="border:1px solid #e2e8f0;border-radius:6px;padding:3px 6px;background:#fff;gap:3px 8px;">
          <label class="d-flex align-items-center gap-2 mb-0" style="font-size:11.5px;color:#1e3a5f;cursor:pointer;flex:1 0 auto;">
            <input type="checkbox" class="form-check-input mt-0 chk-ref-prazo" data-ref="${r.ref}" style="flex:none;">
            <span style="white-space:nowrap;">${r.curto}</span>
          </label>
          <span class="d-flex align-items-center gap-2" style="margin-left:auto;">
          ${r.ref === "contrato" ? "" : `<button type="button" title="Histórico de mudanças (PDV e Produção)" data-campo="${r.campo}" onclick="verHistoricoCaracteristica(this)" style="width:16px;height:16px;border-radius:50%;border:1px solid #cbd5e1;background:#f8fafc;color:#475569;font:italic 700 10px/14px Georgia,serif;padding:0;cursor:pointer;flex:none;text-transform:none;">i</button>`}
          <input type="date" name="${r.campo}" class="form-control form-control-sm" style="width:128px;flex:none;padding:1px 6px;font-size:11.5px;${r.ref === "contrato" ? "background:#f3f3f3;" : ""}"${r.ref === "contrato" ? ` readonly value="${contrato}"` : ""}></span>
        </div>`).join("");
}

const _semAcentoPrazo = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
// Condição (texto) → referência; "" quando o texto não é de nenhuma opção (ex.: personalizado)
function refPrazoPorTexto(texto) {
  const t = _semAcentoPrazo(texto);
  if (!t.trim()) return "";
  return REFS_PRAZO.find(r => r.chave && t.includes(r.chave))?.ref || "";
}

// Feriados (todos os pedidos) + dias sem trabalho deste pedido, cadastrados no app de produção
window._diasNaoUteisPDV = new Set();
window._feriadosPDV = new Set();   // feriados de todos os pedidos
window._diasPedidoPDV = new Set(); // dias sem trabalho só deste pedido
(function carregarDiasNaoUteisPDV() {
  const id = new URLSearchParams(location.search).get("id") || "";
  fetch("https://app-producao-b843a894d7ea.herokuapp.com/api/feriados/publico?pedido=" + encodeURIComponent(id))
    .then(r => r.ok ? r.json() : null)
    .then(d => {
      if (!d) return;
      window._feriadosPDV = new Set(d.feriados || []);
      window._diasPedidoPDV = new Set(d.pedido || []);
      window._diasNaoUteisPDV = new Set([...window._feriadosPDV, ...window._diasPedidoPDV]);
      window.atualizarPrazosPDV();
    })
    .catch(() => {});
})();

function _isoPrazoPDV(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function _fmtPrazoPDV(iso) { const [a, m, d] = String(iso).split("-"); return d && m && a ? `${d}/${m}/${a}` : ""; }
// Soma dias úteis e conta o que foi pulado (para explicar a data na tela)
function _detalheDiasUteisPDV(iso, dias) {
  const d = new Date(iso + "T12:00:00");
  const det = { fim: "", fds: 0, feriados: [], pedido: [] };
  if (isNaN(d)) return det;
  let c = dias;
  while (c > 0) {
    d.setDate(d.getDate() + 1);
    const dw = d.getDay(), dia = _isoPrazoPDV(d);
    if (dw === 0 || dw === 6) det.fds++;
    else if (window._feriadosPDV.has(dia)) det.feriados.push(dia);
    else if (window._diasPedidoPDV.has(dia)) det.pedido.push(dia);
    else c--;
  }
  det.fim = _isoPrazoPDV(d);
  return det;
}
function _somarDiasUteisPDV(iso, dias) { return _detalheDiasUteisPDV(iso, dias).fim; }

// Redesenha as linhas de um grupo (marcador e destaque), a entrega da opção marcada
// e a sugestão quando o marcador não bate com a condição (só sugere, não trava)
function atualizarPrazoBloco(bloco) {
  const wrap = bloco?.querySelector(".ref-prazo-wrap");
  if (!wrap) return;
  const dias = parseInt(bloco.querySelector('input[name="previsaoEntrega"]')?.value, 10);
  const sel = wrap.querySelector('input[name="referenciaPrazo"]')?.value || "";
  let dataSel = "";
  wrap.querySelectorAll(".ref-prazo-card").forEach(card => {
    const on = card.dataset.ref === sel;
    const chk = card.querySelector(".chk-ref-prazo");
    if (chk) chk.checked = on;
    card.style.borderColor = on ? "#93c5fd" : "#e2e8f0";
    card.style.background = on ? "#eef5ff" : "#fff";
    if (on) dataSel = card.querySelector('input[type="date"]')?.value || "";
  });
  const out = wrap.querySelector(".ref-prazo-final");
  if (!out) return;
  const ref = REFS_PRAZO.find(r => r.ref === sel);
  const dm = iso => _fmtPrazoPDV(iso).slice(0, 5);
  const lista = arr => arr.length > 1 ? arr.slice(0, -1).map(dm).join(", ") + " e " + dm(arr[arr.length - 1]) : dm(arr[0]);
  let txt, detalhe = "";
  if (!ref) txt = `<span style="color:#b45309;">Marque de qual data o prazo conta.</span>`;
  else if (!dataSel) txt = `<span style="color:#b45309;">Preencha a data: ${ref.curto}.</span>`;
  else if (!(dias > 0)) txt = `${_fmtPrazoPDV(dataSel)} · <span style="color:#b45309;">informe o prazo (dias úteis).</span>`;
  else {
    const det = _detalheDiasUteisPDV(dataSel, dias);
    txt = `${_fmtPrazoPDV(dataSel)} + ${dias} dias úteis = <b style="color:#15803d;">${_fmtPrazoPDV(det.fim)}</b>`;
    const partes = [];
    if (det.fds) partes.push(`${det.fds} dias de fim de semana`);
    if (det.feriados.length) partes.push(`feriado${det.feriados.length > 1 ? "s" : ""} ${lista(det.feriados)}`);
    if (det.pedido.length) partes.push(`dia${det.pedido.length > 1 ? "s" : ""} sem trabalho deste pedido ${lista(det.pedido)}`);
    detalhe = partes.length ? `<div style="font-size:10.5px;color:#64748b;margin-top:2px;">Não contou: ${partes.join(" · ")}.</div>` : "";
  }
  // Sugestão: a condição escolhida pede outra data
  const cond = bloco.querySelector('textarea[name="informacoesProduto"]')?.value || "";
  const refCond = refPrazoPorTexto(cond) || (cond.trim() ? "personalizado" : "");
  let sugestao = "";
  if (refCond && refCond !== sel) {
    const r = REFS_PRAZO.find(x => x.ref === refCond);
    sugestao = `<div style="font-size:10.5px;color:#92400e;background:#fffbeb;border:1px solid #fcd34d;border-radius:5px;padding:4px 6px;margin-top:4px;">
      Sugestão: a condição ${refCond === "personalizado" ? "é personalizada" : `é «${r.curto}»`}, mas está marcado «${ref ? ref.curto : "nenhum"}».
      Marque «${r.curto}» e preencha a data dela.
      <a href="#" class="ref-prazo-usar" data-ref="${refCond}" style="font-weight:700;">Marcar «${r.curto}»</a></div>`;
  }
  out.innerHTML = `<b style="color:#0f172a;">Entrega:</b> ` + txt + detalhe + sugestao;
}
window.atualizarPrazosPDV = function () {
  document.querySelectorAll(".main-container").forEach(atualizarPrazoBloco);
};

// Marca a referência do grupo ("" = nenhuma; o app de produção usa o contrato)
// definirRefPrazo = escolha de quem usa a tela (grava na hora, PDV + Produção + histórico);
// _definirRefPrazoBase = só a tela (ao abrir a proposta ou ao receber uma mudança)
function definirRefPrazo(bloco, ref) {
  const hid = bloco?.querySelector('input[name="referenciaPrazo"]');
  const antes = hid?.value || "";
  _definirRefPrazoBase(bloco, ref);
  if (hid && antes !== (ref || "")) window._caracEnviarCampo?.(bloco, "referenciaPrazo", ref || "");
}
function _definirRefPrazoBase(bloco, ref) {
  const hid = bloco?.querySelector('input[name="referenciaPrazo"]');
  if (!hid) return;
  hid.value = ref || "";
  const hidProj = bloco.querySelector('input[name="usarAssinaturaProjetoRef"]');
  if (hidProj) hidProj.value = ref === "projeto" ? "sim" : "nao";
  atualizarPrazoBloco(bloco);
}
// Ao abrir a proposta: o que foi salvo; sem nada salvo, deduz pela condição do item
window.aplicarRefPrazoSalva = function (bloco, parametros) {
  const p = parametros || {};
  const ref = p.referenciaPrazo || (p.usarAssinaturaProjetoRef === "sim" ? "projeto" : "") || refPrazoPorTexto(p.informacoesProduto);
  _definirRefPrazoBase(bloco, ref);
};

document.addEventListener("change", e => {
  const t = e.target;
  const bloco = t?.closest?.(".main-container");
  if (!bloco) return;
  if (t.classList.contains("chk-ref-prazo")) { definirRefPrazo(bloco, t.checked ? t.dataset.ref : ""); return; }
  if (t.matches('textarea[name="informacoesProduto"]')) {
    const ref = refPrazoPorTexto(t.value);
    if (ref) definirRefPrazo(bloco, ref); else atualizarPrazoBloco(bloco);
    return;
  }
  if (t.name === "previsaoEntrega" || t.closest(".ref-prazo-wrap")) atualizarPrazoBloco(bloco);
  // data de referência digitada: grava na hora (espera terminar de digitar o ano)
  if (t.type === "date" && t.closest(".ref-prazo-wrap") && !t.readOnly && t.name) {
    clearTimeout(t._caracT);
    t._caracT = setTimeout(() => {
      const v = t.value || "";
      if (v && !(+v.slice(0, 4) >= 2000 && +v.slice(0, 4) <= 2100)) {
        // ano digitado errado (ex.: 3019): não grava e avisa, para não ficar diferente da Produção sem ninguém saber
        t.style.borderColor = "#dc2626";
        _caracAviso(`Confira o ano (${v.slice(0, 4)}): a data não foi gravada nem enviada para a Produção.`, true);
        return;
      }
      t.style.borderColor = "";
      if (t._caracUltimo === v) return;
      t._caracUltimo = v;
      window._caracEnviarCampo?.(bloco, t.name, v);
    }, 1200);
  }
});
// "Marcar «...»" da sugestão
document.addEventListener("click", e => {
  const a = e.target?.closest?.(".ref-prazo-usar");
  if (!a) return;
  e.preventDefault();
  definirRefPrazo(a.closest(".main-container"), a.dataset.ref);
});
document.addEventListener("input", e => {
  const t = e.target;
  if (t?.type === "checkbox") return; // o marcador é tratado no "change"
  if (t?.name === "previsaoEntrega" || t?.closest?.(".ref-prazo-wrap")) atualizarPrazoBloco(t.closest(".main-container"));
});


function preencherValoresFinanceiros(blocoId) {

  const bloco = document.getElementById(blocoId);
 atualizarValoresDasParcelas()
  if (!bloco) {
    console.warn(`Bloco ${blocoId} não encontrado.`);
    return;
  }

  const inputs = bloco.querySelectorAll('input[name]');
  const dados = {};

  // Coletar valores dos inputs
  inputs.forEach(input => {
    const nome = input.name;
    const valor = input.value.trim().replace(',', '.').replace('R$', '');
    dados[nome] = parseFloat(valor) || 0;
  });

  // Extrair percentuais
  const impostos = dados.impostos / 100;
  const margemLucro = dados.margem_lucro / 100;
  const gastosTotais = dados.gasto_operacional / 100;
  const negociacao = dados.margem_negociacao / 100;
  const miudezas = dados.miudezas / 100;
  const comissaoArquiteta = dados.comissao_arquiteta / 100;
  const margemSegunraca = dados.margem_seguranca / 100;

  
  // Obter total da tabela (soma da coluna "Valor de Custo Final")
  const tabela = bloco.querySelector("table");
  if (!tabela) {
    adicionarTotalizadoresPorAmbienteComAgrupamento();
    return;
  }
  let materialBase = 0;
  tabela.querySelectorAll("tbody tr").forEach(linha => {
    const valorStr = linha.querySelector(".custo-unitario")?.textContent?.replace("R$", "").replace(",", ".");
    const valor = parseFloat(valorStr || 0);
    materialBase += valor;
  });


  // Custo total de material com miudezas
  const custoMaterial = materialBase * (1 + miudezas);

  const divisor = 1 - (gastosTotais + margemLucro + impostos);
  if (divisor <= 0) {
    console.error("❌ Erro: soma dos percentuais maior ou igual a 100%");
    adicionarTotalizadoresPorAmbienteComAgrupamento();
    return;
  }

  // Fórmula: custo de material / (1 - gastosTotais - margemLucro - impostos) * (1 + comissaoArquiteta)
  const precoMinimo = (custoMaterial / (1- gastosTotais -margemLucro - impostos )) * (1 + (comissaoArquiteta + margemSegunraca));
  const negociacao1 =  negociacao
  const precoSugerido = precoMinimo * (1 + negociacao1 );

  // Preencher os campos no HTML
  const inputMin = bloco.querySelector('input[name="precoMinimo"]');
  const inputSug = bloco.querySelector('input[name="precoSugerido"]');
  const inputCusto = bloco.querySelector('input[name="custoTotalMaterial"]');

  if (inputMin) inputMin.value = precoMinimo.toFixed(2);
  if (inputSug) inputSug.value = precoSugerido.toFixed(2);
  if (inputCusto) inputCusto.value = custoMaterial.toFixed(2);

  // Atualizar total no rodapé da tabela
  const totalRodape = bloco.querySelector('table tfoot td[colspan="8"] strong');
  if (totalRodape) totalRodape.textContent = `R$ ${precoSugerido.toFixed(2)}`;

  // Mostrar no console os valores detalhados
  const valorImpostos = precoMinimo * impostos;
  const valorMargem = precoMinimo * margemLucro;
  const valorGastos = precoMinimo * gastosTotais;
  const valorComissao = precoMinimo * comissaoArquiteta;
  const valorNegociacao = precoMinimo * negociacao;
  const valorMiudezas = materialBase * miudezas;

const campoVAlorSegunrnçaDesperdicio = precoMinimo - precoMinimo / (1 + comissaoArquiteta + margemSegunraca);
const campoValorGastosOperacionais = (precoMinimo-campoVAlorSegunrnçaDesperdicio)*(gastosTotais);

const campoValorPorcentagemImpostos = impostos;
const campoValorMinimo = precoMinimo;
const campoValorImpostos = impostos * precoMinimo;

const somaValotres = campoValorImpostos + custoMaterial + campoValorGastosOperacionais

const campoValorMargemLucro =  (campoValorMinimo-  somaValotres) - margemSegunraca ;
const campoValorSeguranca = (custoMaterial/(1-campoValorGastosOperacionais - campoValorMargemLucro  - valorImpostos))* valorMargem  ;

const campoValorMiudezas = custoMaterial - custoMaterial / (1 + miudezas);
const campoNegocia = precoSugerido - precoMinimo


const arqeuiteto = (custoMaterial/(1-campoValorGastosOperacionais - campoValorMargemLucro - campoValorImpostos))* comissaoArquiteta  ;


console.log( "teste ",arqeuiteto)

adicionarBotaoResumoFinanceiro(blocoId)
adicionarTotalizadoresPorAmbienteComAgrupamento();

 }

 function calcularValoresFinanceiros(blocoId) {
  const bloco = document.getElementById(blocoId);
  if (!bloco) return null;

  // Tenta encontrar valores mesmo se não tiver input
  const buscarValor = (nome, padrao = 0) => {
    const input = bloco.querySelector(`input[name='${nome}']`);
    if (!input) return padrao;
    const valor = input.value.trim().replace(',', '.').replace('R$', '');
    return parseFloat(valor) || padrao;
  };

  // Busca os percentuais ou usa 0 como fallback
  const impostos = buscarValor("impostos") / 100;
  const margemLucro = buscarValor("margem_lucro") / 100;
  const gastosTotais = buscarValor("gasto_operacional") / 100;
  const negociacao = buscarValor("margem_negociacao") / 100;
  const miudezas = buscarValor("miudezas") / 100;
  const comissaoArquiteta = buscarValor("comissao_arquiteta") / 100;
  const margemSeguranca = buscarValor("margem_seguranca") / 100;

  const tabela = bloco.querySelector("table");
  if (!tabela) return null;

  let materialBase = 0;
  tabela.querySelectorAll("tbody tr").forEach(linha => {
    const valorStr = linha.querySelector(".custo-unitario")?.textContent?.replace("R$", "").replace(",", ".");
    const valor = parseFloat(valorStr || 0);
    materialBase += valor;
  });

  const custoMaterial = materialBase * (1 + miudezas);
  const divisor = 1 - (gastosTotais + margemLucro + impostos);
  if (divisor <= 0) {
    console.error("❌ Erro: soma dos percentuais maior ou igual a 100%");
    return null;
  }

  const precoMinimo = (custoMaterial / divisor) * (1 + comissaoArquiteta + margemSeguranca);
  const precoSugerido = precoMinimo * (1 + negociacao);
  const campoVAlorSegunrnçaDesperdicio = precoMinimo - precoMinimo / (1 + comissaoArquiteta + margemSegunraca);
  const campoValorGastosOperacionais = (precoMinimo - campoVAlorSegunrnçaDesperdicio) * gastosTotais;
  const campoValorPorcentagemImpostos = impostos;
  const campoValorMinimo = precoMinimo;
  const campoValorImpostos = impostos * precoMinimo;
  const somaValotres = campoValorImpostos + custoMaterial + campoValorGastosOperacionais;
  const campoValorMargemLucro = (campoValorMinimo - somaValotres) - campoValorSeguranca;
  const campoValorSeguranca = (custoMaterial/(1-campoValorGastosOperacionais - campoValorMargemLucro - campoValorImpostos))* margemSeguranca  ;
  const arqeuiteto = (custoMaterial/(1-campoValorGastosOperacionais - campoValorMargemLucro - campoValorImpostos))* comissaoArquiteta  ;
  const campoValorMiudezas = custoMaterial - custoMaterial / (1 + miudezas);
  const campoNegocia = precoSugerido - precoMinimo;

  console.log( "Arquiteto", arqeuiteto, "Segurança",  campoValorSeguranca)

  return {
    campoVAlorSegunrnçaDesperdicio,
    campoValorGastosOperacionais,
    campoValorImpostos,
    campoValorMinimo: precoMinimo,
    campoValorMargemLucro,
    campoValorMiudezas,
    campoNegocia
  };
}

function calcularValoresFinanceiros(blocoId) {
  const bloco = document.getElementById(blocoId);
  if (!bloco) return null;

  const inputs = bloco.querySelectorAll('input[name]');
  const dados = {};
  inputs.forEach(input => {
    const nome = input.name;
    const valor = input.value.trim().replace(',', '.').replace('R$', '');
    dados[nome] = parseFloat(valor) || 0;
  });

  const impostos = dados.impostos / 100;
  const margemLucro = dados.margem_lucro / 100;
  const gastosTotais = dados.gasto_operacional / 100;
  const negociacao = dados.margem_negociacao / 100;
  const miudezas = dados.miudezas / 100;
  const comissaoArquiteta = dados.comissao_arquiteta / 100;
  const margemSegunraca = dados.margem_seguranca / 100;

  const tabela = bloco.querySelector("table");
  let materialBase = 0;
  tabela.querySelectorAll("tbody tr").forEach(linha => {
    const valorStr = linha.querySelector(".custo-unitario")?.textContent?.replace("R$", "").replace(",", ".");
    const valor = parseFloat(valorStr || 0);
    materialBase += valor;
  });

  const custoMaterial = materialBase * (1 + miudezas);
  const divisor = 1 - (gastosTotais + margemLucro + impostos);
  if (divisor <= 0) {
    console.error("❌ Erro: soma dos percentuais maior ou igual a 100%");
    return null;
  }

  const precoMinimo = (custoMaterial / divisor) * (1 + (comissaoArquiteta + margemSegunraca));
  const precoSugerido = precoMinimo * (1 + negociacao);

  const campoVAlorSegunrnçaDesperdicio = precoMinimo - precoMinimo / (1 + comissaoArquiteta + margemSegunraca);
  const campoValorGastosOperacionais = (precoMinimo - campoVAlorSegunrnçaDesperdicio) * gastosTotais;
  const campoValorPorcentagemImpostos = impostos;
  const campoValorMinimo = precoMinimo;
  const campoValorImpostos = impostos * precoMinimo;
  const somaValotres = campoValorImpostos + custoMaterial + campoValorGastosOperacionais;
  const campoValorMargemLucro = (campoValorMinimo - somaValotres) - margemSegunraca;
  const campoValorSeguranca = (custoMaterial/(1-campoValorGastosOperacionais - campoValorMargemLucro - campoValorImpostos))* margemSegunraca  ;
  const arqeuiteto = (custoMaterial/(1-campoValorGastosOperacionais - campoValorMargemLucro - campoValorImpostos))* comissaoArquiteta  ;
  const campoValorMiudezas = custoMaterial - custoMaterial / (1 + miudezas);
  const campoNegocia = precoSugerido - precoMinimo;

  

  return {
    campoVAlorSegunrnçaDesperdicio,
    campoValorGastosOperacionais,
    campoValorPorcentagemImpostos,
    campoValorMinimo,
    campoValorImpostos,
    campoValorSeguranca,
    campoValorMargemLucro,
    campoValorMiudezas,
    campoNegocia
  };
}

function adicionarBotaoResumoFinanceiro(blocoId) {
  const bloco = document.getElementById(blocoId);
  if (!bloco) return;

  const botaoExistente = bloco.querySelector(".btn-detalhes-financeiros");
  if (botaoExistente) return;

  const botao = document.createElement("button");
  botao.className = "btn btn-outline-info btn-sm btn-detalhes-financeiros";
  botao.innerHTML = "📊 Ver Detalhes Financeiros";
  botao.style.marginTop = "8px";

  botao.addEventListener("click", () => {
    abrirPopupValoresFinanceiros(blocoId);
  });

  const destino = bloco.querySelector(".tab-pane") || bloco;
  destino.appendChild(botao);
}

function abrirPopupValoresFinanceiros(blocoId) {
  const valores = calcularValoresFinanceiros(blocoId);
  if (!valores) return;

  const html = `
    <div style="padding: 20px; font-size: 14px; max-width: 400px;">
      <h5 class="mb-3">Resumo Financeiro</h5>
      <ul class="list-group">
        <li class="list-group-item">💰 <strong>Valor Gastos Operacionais:</strong> R$ ${valores.campoValorGastosOperacionais.toFixed(2)}</li>
        <li class="list-group-item">📈 <strong>Margem de Lucro:</strong> R$ ${valores.campoValorMargemLucro.toFixed(2)}</li>
        <li class="list-group-item">🧾 <strong>Valor Impostos:</strong> R$ ${valores.campoValorImpostos.toFixed(2)}</li>
        <li class="list-group-item">💼 <strong>Valor Mínimo:</strong> R$ ${valores.campoValorMinimo.toFixed(2)}</li>
        <li class="list-group-item">🏗 <strong>Margem + Comissão Arquiteto:</strong> R$ ${valores.campoVAlorSegunrnçaDesperdicio.toFixed(2)}</li>
        <li class="list-group-item">📦 <strong>Miudezas:</strong> R$ ${valores.campoValorMiudezas.toFixed(2)}</li>
        <li class="list-group-item">📝 <strong>Valor Sugerido (Negociação):</strong> R$ ${valores.campoNegocia.toFixed(2)}</li>
      </ul>
      <div class="text-end mt-3">
        <button class="btn btn-sm btn-secondary" onclick="this.closest('.popup-financeiro').remove()">Fechar</button>
      </div>
    </div>
  `;

  const popup = document.createElement("div");
  popup.className = "popup-financeiro";
  popup.innerHTML = html;
  popup.style.position = "fixed";
  popup.style.top = "50%";
  popup.style.left = "50%";
  popup.style.transform = "translate(-50%, -50%)";
  popup.style.backgroundColor = "#fff";
  popup.style.border = "1px solid #ccc";
  popup.style.borderRadius = "12px";
  popup.style.boxShadow = "0 4px 20px rgba(0,0,0,0.2)";
  popup.style.zIndex = 10000;

  document.body.appendChild(popup);
}


function exibirResumoFinanceiroConsole(blocoId) {
  const bloco = document.getElementById(blocoId);
  if (!bloco) return;

  const valoresCalculados = calcularValoresFinanceiros(blocoId);
  if (!valoresCalculados) return;

  console.log("Valor Gastos Operacionais:", valoresCalculados.campoValorGastosOperacionais.toFixed(2));
  console.log("Margem de Lucro:", valoresCalculados.campoValorMargemLucro.toFixed(2));
  console.log("Valor Impostos:", valoresCalculados.campoValorImpostos.toFixed(2));
  console.log("Valor Mínimo:", valoresCalculados.campoValorMinimo.toFixed(2));
  console.log("Valor Margem + comissão arquiteto:", valoresCalculados.campoVAlorSegunrnçaDesperdicio.toFixed(2));
  console.log("Miudezas:", valoresCalculados.campoValorMiudezas.toFixed(2));
  console.log("Valor sugerido:", valoresCalculados.campoNegocia.toFixed(2));
}



function duplicarBlocoViaDOM(idOriginal) {
  const blocoOriginal = document.getElementById(idOriginal);
  if (!blocoOriginal) {
    console.warn(`❌ Bloco com ID ${idOriginal} não encontrado.`);
    return;
  }

  // Novo ID único
  const novoId = `bloco-${blocoIndex++}`;

  // Clonar DOM
  const novoBloco = blocoOriginal.cloneNode(true);
  novoBloco.id = novoId;

  // Atualiza todos os atributos de ID e referencias internas
  const htmlAtualizado = novoBloco.innerHTML.replaceAll(idOriginal, novoId);
  novoBloco.innerHTML = htmlAtualizado;

  // Atualiza atributos específicos que não são apenas IDs
  const elementos = novoBloco.querySelectorAll("*");
  elementos.forEach(el => {
    if (el.id?.includes(idOriginal)) el.id = el.id.replace(idOriginal, novoId);
    if (el.getAttribute("data-id-grupo") === idOriginal)
      el.setAttribute("data-id-grupo", novoId);

    if (el.getAttribute("onclick")?.includes(idOriginal))
      el.setAttribute("onclick", el.getAttribute("onclick").replaceAll(idOriginal, novoId));

    if (el.getAttribute("data-bs-target")?.includes(idOriginal))
      el.setAttribute("data-bs-target", el.getAttribute("data-bs-target").replaceAll(idOriginal, novoId));

    if (el.getAttribute("aria-controls")?.includes(idOriginal))
      el.setAttribute("aria-controls", el.getAttribute("aria-controls").replaceAll(idOriginal, novoId));

    if (el.getAttribute("data-bs-parent")?.includes(idOriginal))
      el.setAttribute("data-bs-parent", el.getAttribute("data-bs-parent").replaceAll(idOriginal, novoId));
  });

  // Copia valores dos inputs manualmente (evita inputs limpos pelo cloneNode)
  const inputsOriginais = blocoOriginal.querySelectorAll("input, select, textarea");
  const inputsDuplicados = novoBloco.querySelectorAll("input, select, textarea");

  inputsOriginais.forEach((inputOrig, index) => {
    const valor = inputOrig.value;
    const inputNovo = inputsDuplicados[index];
    if (inputNovo) inputNovo.value = valor;
  });

  // Adiciona bloco ao DOM
  const container = document.getElementById("blocosProdutosContainer");
  container.appendChild(novoBloco);

  // Reativa funcionalidades
  setTimeout(() => {
    if (typeof ativarRecalculoEmTodasTabelas === "function") ativarRecalculoEmTodasTabelas();
    if (typeof preencherValoresFinanceiros === "function") preencherValoresFinanceiros(novoId);
    if (typeof simularFocusEBlurEmTodosCamposFormula === "function") simularFocusEBlurEmTodosCamposFormula();
  }, 500);

  console.log(`✅ Bloco duplicado: ${idOriginal} → ${novoId}`);
}



window.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".main-container").forEach(bloco => {
    adicionarBotaoResumoFinanceiro(bloco.id);
  });
});












// 🔁 Ativa o recálculo automático ao alterar inputs financeiros (exclui campos informativos)
const _CAMPOS_NAO_FINANCEIROS = new Set([
  'previsaoEntrega', 'informacoesProduto', 'ambiente', 'usarAssinaturaProjetoRef', 'referenciaPrazo', 'aoArLivre', 'formato'
]);

// ── Características do produto (aba "Características") ─────────────────────────────
// Gravadas em parametros.aoArLivre (sim | nao | parte) e parametros.formato (reta | inclinada | parte).
// Ficam em <input type="hidden"> dentro da aba: o salvar já lê todo ".tab-pane input[name]".
// Obrigatórias por etapa em Ajustes → Etapas → Campos obrigatórios (grupo "Bloco — Características"):
// nas etapas marcadas, sem elas não gera PDF nem envia para a Omie.
const CARACTERISTICAS_PRODUTO = [
  { campo: "aoArLivre", rotulo: "Ao ar livre", opcoes: [
    { v: "sim",   t: "Sim" },
    { v: "nao",   t: "Não (coberta)" },
    { v: "parte", t: "Parte e parte" },
  ] },
  { campo: "formato", rotulo: "Formato", opcoes: [
    { v: "reta",      t: "Reta" },
    { v: "inclinada", t: "Inclinada" },
    { v: "parte",     t: "Parte reta e parte inclinada" },
  ] },
];
window.CARACTERISTICAS_PRODUTO = CARACTERISTICAS_PRODUTO;

// Texto para os PDFs (Ordem de serviço, Etapas, Relatório de entrega, Folha de projeto): "Ao ar livre: Sim · Formato: Reta"
window.caracteristicasTexto = function (blocoId) {
  const bloco = document.getElementById(blocoId);
  if (!bloco) return "";
  return CARACTERISTICAS_PRODUTO.map(c => {
    const v = bloco.querySelector(`input[name="${c.campo}"]`)?.value || "";
    return c.rotulo + ": " + (c.opcoes.find(o => o.v === v)?.t || "não informado");
  }).join(" · ");
};

function _htmlCaracteristicas() {
  return `<form class="row g-2 caracteristicas-produto" onsubmit="return false">
    ${CARACTERISTICAS_PRODUTO.map(c => `
      <div class="col-12 carac-wrap" data-carac="${c.campo}">
        <label class="form-label fw-semibold mb-1 d-flex align-items-center" style="font-size:11px;text-transform:uppercase;letter-spacing:.04em;color:#555;gap:6px;">${c.rotulo}
          <button type="button" title="Histórico de mudanças (PDV e Produção)" onclick="verHistoricoCaracteristica(this)" style="width:17px;height:17px;border-radius:50%;border:1px solid #cbd5e1;background:#f8fafc;color:#475569;font:italic 700 11px/15px Georgia,serif;padding:0;cursor:pointer;text-transform:none;">i</button></label>
        <input type="hidden" name="${c.campo}" value="">
        <div class="d-flex flex-column" style="gap:4px;">
          ${c.opcoes.map(o => `<button type="button" class="btn btn-sm btn-outline-secondary text-start carac-op" data-v="${o.v}" onclick="escolherCaracteristica(this)">${o.t}</button>`).join("")}
        </div>
      </div>`).join('<div class="col-12"><hr class="my-1" style="border-color:#e0e0e0;"></div>')}
  </form>`;
}

// Clique numa opção: grava no hidden (também no atributo, para o "Duplicar" levar junto) e marca o botão
function escolherCaracteristica(btn) {
  const wrap = btn.closest(".carac-wrap");
  const hid = wrap?.querySelector("input[type=hidden]");
  if (!hid) return;
  const v = hid.value === btn.dataset.v ? "" : btn.dataset.v;   // clicar de novo desmarca
  hid.value = v; hid.setAttribute("value", v);
  _pintarCaracteristicas(wrap.closest(".main-container"));
  _caracEnviar([{ bloco: wrap.closest(".main-container"), campo: wrap.dataset.carac, valor: v }]);   // grava na hora (PDV + Produção + histórico)
  if (v) _oferecerCaracEmMassa(wrap.closest(".main-container"), wrap.dataset.carac, v);
  else document.getElementById("carac-massa")?.remove();
}

// Marcar em massa: depois de escolher num item, oferece a mesma opção para os outros itens da proposta
function _nomeBlocoCarac(bloco) {
  const nome = (bloco.querySelector('[id^="titulo-accordion-"]')?.textContent || "").trim() || "Item";
  const amb = bloco.querySelector("input[data-id-grupo]")?.value?.trim() || "";
  return nome + (amb ? " (" + amb + ")" : "");
}
function _oferecerCaracEmMassa(origem, campo, v) {
  document.getElementById("carac-massa")?.remove();
  const c = CARACTERISTICAS_PRODUTO.find(x => x.campo === campo);
  const op = c?.opcoes.find(o => o.v === v);
  if (!c || !op) return;
  const outros = [...document.querySelectorAll("#blocosProdutosContainer .main-container")].filter(b => b !== origem);
  if (!outros.length) return;                      // só há este produto: nada a perguntar
  const esc = s => String(s).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
  const rot = val => c.opcoes.find(o => o.v === val)?.t || "";
  // 1º pergunta: só neste produto ou também em outros? Escolhendo "outros", aparece a lista para definir quais
  const painel = document.createElement("div");
  painel.id = "carac-massa";
  painel.style.cssText = "position:fixed;inset:0;z-index:2000;background:rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;padding:16px;";
  painel.innerHTML = `
    <div style="width:380px;max-width:100%;background:#fff;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.25);font-size:13px;">
      <div style="padding:14px 16px;border-bottom:1px solid #eee;display:flex;align-items:flex-start;gap:8px;">
        <div style="flex:1;"><div style="font-weight:700;font-size:14px;">Preencher em outros produtos?</div>
          <div style="color:#555;margin-top:2px;">${esc(c.rotulo)}: <b>${esc(op.t)}</b></div></div>
        <button type="button" data-acao="fechar" title="Fechar" style="border:0;background:none;font-size:20px;line-height:1;color:#888;cursor:pointer;">×</button>
      </div>
      <div data-etapa="pergunta" style="padding:14px 16px;display:flex;gap:8px;">
        <button type="button" class="btn btn-light" style="flex:1;" data-acao="fechar">Só neste produto</button>
        <button type="button" class="btn btn-primary" style="flex:1;" data-acao="outros">Em outros produtos</button>
      </div>
      <div data-etapa="lista" style="display:none;">
        <div style="padding:8px 16px 2px;color:#555;">Marque os produtos que também recebem <b>${esc(op.t)}</b>:</div>
        <div style="padding:4px 16px 8px;max-height:300px;overflow:auto;">
          <label style="display:flex;gap:8px;align-items:center;font-weight:600;padding:4px 0;border-bottom:1px dashed #eee;margin-bottom:4px;cursor:pointer;">
            <input type="checkbox" data-acao="todos"> Todos os produtos</label>
          ${outros.map((b, i) => {
            const atual = b.querySelector(`input[name="${campo}"]`)?.value || "";
            return `<label style="display:flex;gap:8px;align-items:flex-start;padding:4px 0;cursor:pointer;">
              <input type="checkbox" data-i="${i}" ${atual === v ? "checked disabled" : ""} style="margin-top:3px;">
              <span>${esc(_nomeBlocoCarac(b))}<br><small style="color:${atual ? "#888" : "#d97706"};">${atual ? (atual === v ? "já marcado" : "hoje: " + esc(rot(atual))) : "sem preencher"}</small></span></label>`;
          }).join("")}
        </div>
        <div style="padding:10px 16px;border-top:1px solid #eee;display:flex;gap:8px;justify-content:flex-end;">
          <button type="button" class="btn btn-sm btn-light" data-acao="fechar">Cancelar</button>
          <button type="button" class="btn btn-sm btn-primary" data-acao="aplicar">Aplicar</button>
        </div>
      </div>
    </div>`;
  const caixas = () => [...painel.querySelectorAll("input[data-i]:not(:disabled)")];
  const sincTodos = () => { const t = painel.querySelector('[data-acao="todos"]'); const cs = caixas(); t.checked = cs.length > 0 && cs.every(x => x.checked); };
  const tecla = e => { if (e.key === "Escape") fechar(); };
  const fechar = () => { document.removeEventListener("keydown", tecla); painel.remove(); };
  document.addEventListener("keydown", tecla);
  painel.addEventListener("change", e => {
    if (e.target.dataset.acao === "todos") caixas().forEach(x => { x.checked = e.target.checked; });
    else sincTodos();
  });
  painel.addEventListener("click", e => {
    if (e.target === painel) return fechar();      // clicar fora = só neste produto
    const acao = e.target.closest("[data-acao]")?.dataset.acao;
    if (acao === "fechar") return fechar();
    if (acao === "outros") {
      painel.querySelector('[data-etapa="pergunta"]').style.display = "none";
      painel.querySelector('[data-etapa="lista"]').style.display = "";
      return;
    }
    if (acao !== "aplicar") return;
    const envio = [];
    caixas().filter(x => x.checked).forEach(x => {
      const b = outros[+x.dataset.i];
      const hid = b.querySelector(`input[name="${campo}"]`);
      if (!hid) return;
      hid.value = v; hid.setAttribute("value", v);
      hid.dispatchEvent(new Event("change", { bubbles: true }));
      _pintarCaracteristicas(b);
      envio.push({ bloco: b, campo, valor: v });
    });
    if (envio.length) _caracEnviar(envio);
    fechar();
  });
  sincTodos();
  document.body.appendChild(painel);
}
// ── Tempo real com o Sistema de Produção ───────────────────────────────────────────
// Cada escolha é gravada na hora pelo app de produção (/api/caracteristicas): ele grava na proposta do PDV,
// atualiza a Produção e guarda o histórico (quem, quando, de onde). A Produção também pode mudar:
// aqui a tela pergunta a cada poucos segundos e troca o que mudou lá. Só em propostas já salvas (editar.html?id=).
const _CARAC_API = "https://app-producao-b843a894d7ea.herokuapp.com/api/caracteristicas/";
const _caracHist = new Map();          // posição do item -> { valores, historico }
let _caracDesde = 0, _caracTimer = null;
const _caracInicio = Date.now();      // mudança feita depois que a página abriu pode não ter vindo na proposta carregada
function _caracPropostaId() {
  const id = new URLSearchParams(location.search).get("id") || "";
  return /editar\.html$/i.test(location.pathname) && /^[a-f0-9]{24}$/i.test(id) ? id : "";
}
// itens como o salvar grava: na ordem da tela, só os blocos com tabela e ao menos uma linha
function _caracBlocosSalvos() {
  return [...document.querySelectorAll(".main-container")].filter(b => b.querySelector(`#tabela-${b.id} tbody tr:not(.extra-summary-row)`));
}
function _caracDadosBloco(b) {
  return {
    grupo: _caracBlocosSalvos().indexOf(b),
    nome: (b.querySelector("span[id^='titulo-accordion-']")?.textContent || "").trim() || b.id,
    ambiente: b.querySelector(`input[data-id-grupo="${b.id}"]`)?.value?.trim() || "",
  };
}
function _caracAviso(txt, erro) {
  document.getElementById("carac-aviso")?.remove();
  const d = document.createElement("div");
  d.id = "carac-aviso"; d.textContent = txt;
  d.style.cssText = `position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:2100;background:${erro ? "#b91c1c" : "#1e293b"};color:#fff;padding:9px 16px;border-radius:10px;font-size:13px;box-shadow:0 6px 20px rgba(0,0,0,.2);max-width:90vw;`;
  document.body.appendChild(d);
  setTimeout(() => d.remove(), erro ? 6000 : 2200);
}
function _caracGuardar(itens) {
  (itens || []).forEach(it => _caracHist.set(it.grupo, it));
}
async function _caracEnviar(lista) {
  const id = _caracPropostaId();
  if (!id) return;                                   // proposta nova: vai junto quando salvar
  const mudancas = lista.map(x => ({ ..._caracDadosBloco(x.bloco), campo: x.campo, valor: x.valor })).filter(x => x.grupo >= 0);
  if (!mudancas.length) return;
  try {
    const r = await fetch(_CARAC_API + id, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + (localStorage.getItem("token") || "") },
      body: JSON.stringify({ mudancas }),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || "Não consegui gravar agora.");
    _caracGuardar(d.itens);
    if (d.alteradas) _caracAviso(mudancas.length > 1 ? `Gravado em ${mudancas.length} itens · Produção atualizada` : "Gravado · Produção atualizada");
  } catch (e) {
    // desmarcar só vale por aqui (o Salvar não apaga característica já marcada)
    const desmarcou = mudancas.some(m => !m.valor && (m.campo === "aoArLivre" || m.campo === "formato"));
    _caracAviso((e.message || "Não consegui gravar agora.") + (desmarcou ? " A marcação continua gravada: recarregue a página e desmarque de novo." : " A escolha fica na tela e vai junto quando salvar a proposta."), true);
  }
}
window._caracEnviarCampo = (bloco, campo, valor) => _caracEnviar([{ bloco, campo, valor }]);
// nomes e formato de cada campo ligado (para o histórico)
function _campoVivo(campo) {
  const c = CARACTERISTICAS_PRODUTO.find(x => x.campo === campo);
  if (c) return { rotulo: c.rotulo, txt: v => c.opcoes.find(o => o.v === v)?.t || v };
  if (campo === "referenciaPrazo") return { rotulo: "De qual data o prazo conta", txt: v => REFS_PRAZO.find(r => r.ref === v)?.curto || v };
  const r = REFS_PRAZO.find(x => x.campo === campo);
  return { rotulo: r?.curto || campo, txt: v => _fmtPrazoPDV(v) || v };
}
// aplica na tela um valor que veio de fora (Produção ou outra aba)
function _caracAplicarValor(b, campo, v) {
  v = v || "";
  if (campo === "referenciaPrazo") {
    const hid = b.querySelector('input[name="referenciaPrazo"]');
    if (hid && hid.value !== v) { _definirRefPrazoBase(b, v); return true; }
    return false;
  }
  const hid = b.querySelector(`.carac-wrap[data-carac="${campo}"] input[type=hidden]`);
  if (hid) {
    if (hid.value === v) return false;
    hid.value = v; hid.setAttribute("value", v); _pintarCaracteristicas(b); return true;
  }
  const inp = b.querySelector(`.ref-prazo-wrap input[type="date"][name="${campo}"]`);
  if (inp && inp.value !== v && document.activeElement !== inp) {
    inp.value = v; inp.setAttribute("value", v); inp._caracUltimo = v; atualizarPrazoBloco(b); return true;
  }
  return false;
}
// mudanças feitas na Produção (ou em outra aba do PDV) aparecem aqui sem recarregar
async function _caracBuscar() {
  const id = _caracPropostaId();
  if (!id || document.hidden) return;
  try {
    const r = await fetch(_CARAC_API + id + (_caracDesde ? "?desde=" + _caracDesde : ""), {
      headers: { Authorization: "Bearer " + (localStorage.getItem("token") || "") }, cache: "no-store",
    });
    if (!r.ok) return;
    const d = await r.json();
    const primeira = !_caracDesde;
    _caracDesde = d.agora || Date.now();
    const blocos = _caracBlocosSalvos();
    (d.itens || []).forEach(it => {
      _caracGuardar([it]);
      if (primeira && !(new Date(it.atualizadoEm).getTime() > _caracInicio)) return;
      const b = blocos[it.grupo];
      if (!b) return;
      Object.entries(it.valores || {}).forEach(([campo, v]) => _caracAplicarValor(b, campo, v));
    });
  } catch (_) {}
}
function _caracIniciar() {
  if (_caracTimer || !_caracPropostaId()) return;
  _caracBuscar();
  _caracTimer = setInterval(_caracBuscar, 8000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) _caracBuscar(); });
}
// "i": histórico da característica neste item (PDV e Produção)
window.verHistoricoCaracteristica = async function (btn) {
  const bloco = btn.closest(".main-container"), campo = btn.dataset.campo || btn.closest(".carac-wrap")?.dataset.carac;
  if (!bloco || !campo) return;
  const c = _campoVivo(campo);
  const esc = s => String(s ?? "").replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
  document.getElementById("carac-hist")?.remove();
  const ov = document.createElement("div");
  ov.id = "carac-hist";
  ov.style.cssText = "position:fixed;inset:0;z-index:2050;background:rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;padding:16px;";
  ov.innerHTML = `<div style="width:440px;max-width:100%;max-height:80vh;display:flex;flex-direction:column;background:#fff;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.25);font-size:13px;">
    <div style="padding:12px 16px;border-bottom:1px solid #eee;display:flex;align-items:center;gap:8px;">
      <div style="flex:1;"><div style="font-weight:700;font-size:14px;">Histórico · ${esc(c.rotulo)}</div>
        <div style="color:#555;">${esc(_nomeBlocoCarac(bloco))}</div></div>
      <button type="button" data-f style="border:0;background:none;font-size:20px;line-height:1;color:#888;cursor:pointer;">×</button></div>
    <div data-l style="padding:8px 16px 12px;overflow:auto;">Carregando…</div></div>`;
  const fechar = () => { ov.remove(); document.removeEventListener("keydown", tecla); };
  const tecla = e => { if (e.key === "Escape") fechar(); };
  document.addEventListener("keydown", tecla);
  ov.addEventListener("click", e => { if (e.target === ov || e.target.closest("[data-f]")) fechar(); });
  document.body.appendChild(ov);
  const lista = ov.querySelector("[data-l]");
  const id = _caracPropostaId();
  if (!id) { lista.innerHTML = '<div style="color:#888;">Salve a proposta para começar o histórico.</div>'; return; }
  try {
    const r = await fetch(_CARAC_API + id, { headers: { Authorization: "Bearer " + (localStorage.getItem("token") || "") }, cache: "no-store" });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error);
    _caracGuardar(d.itens);
    const grupo = _caracDadosBloco(bloco).grupo;
    const h = ((_caracHist.get(grupo) || {}).historico || []).filter(x => x.campo === campo).reverse();
    const rot = v => v ? esc(c.txt(v)) : '<i style="color:#999;">vazio</i>';
    lista.innerHTML = h.length ? h.map(x => {
      const dt = new Date(x.em);
      return `<div style="padding:8px 0;border-bottom:1px solid #f1f1f1;">
        <div>${rot(x.de)} → <b>${rot(x.para)}</b></div>
        <div style="font-size:12px;color:#666;margin-top:2px;">${esc(x.usuario || "—")} · ${esc(x.origem || "")} · ${dt.toLocaleDateString("pt-BR")} ${dt.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</div></div>`;
    }).join("") : '<div style="color:#888;">Nenhuma mudança registrada ainda. O histórico começa com as mudanças feitas a partir de agora.</div>';
  } catch (e) {
    lista.innerHTML = `<div style="color:#b91c1c;">Não consegui carregar o histórico${e.message ? " (" + esc(e.message) + ")" : ""}.</div>`;
  }
};

function _pintarCaracteristicas(bloco) {
  if (!bloco) return;
  let faltam = 0;
  bloco.querySelectorAll(".carac-wrap").forEach(w => {
    const hid = w.querySelector("input[type=hidden]");
    hid.setAttribute("value", hid.value || "");
    w.classList.remove("carac-falta");
    if (!hid.value) faltam++;
    w.querySelectorAll(".carac-op").forEach(b => {
      const on = b.dataset.v === hid.value;
      b.classList.toggle("active", on);
      b.classList.toggle("btn-primary", on);
      b.classList.toggle("btn-outline-secondary", !on);
    });
  });
  // aviso na aba: bolinha laranja enquanto faltar alguma característica
  const aba = bloco.querySelector('[data-bs-target$="-aba4"]');
  if (aba) aba.innerHTML = "Características" + (faltam ? ' <span title="Falta preencher" style="display:inline-block;width:7px;height:7px;border-radius:50%;background:#f59e0b;vertical-align:middle;"></span>' : "");
}
// Depois de carregar a proposta (preencher.js) ou duplicar um grupo
window.aplicarCaracteristicasSalvas = bloco => { _pintarCaracteristicas(bloco); setTimeout(_caracIniciar, 1500); };
document.addEventListener("DOMContentLoaded", () => {
  const c = document.getElementById("blocosProdutosContainer");
  if (!c) return;
  // grupos novos (incluir / duplicar / carregar) já nascem pintados
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => {
    if (n.nodeType === 1 && n.classList?.contains("main-container")) { setTimeout(() => _pintarCaracteristicas(n), 0); setTimeout(_caracIniciar, 3000); }
  }))).observe(c, { childList: true });
});

// Campos de características exigidos na etapa atual da Kommo (Ajustes → Etapas → Campos obrigatórios)
function _caracteristicasExigidas() {
  const st = window._kommoStatusAtual?.statusId;
  if (!st) return [];
  const t = localStorage.getItem("usuarioTipo") || "";
  const livre = window.Permissoes ? window.Permissoes.pode("semTravas") : (t === "admin" || t === "gestor");
  if (livre) return [];
  const cfg = (() => {
    const s = window.CFgAPI?.obter()?.obrigatoriedadeCampos;
    if (s && Object.keys(s).length) return s;
    try { return JSON.parse(localStorage.getItem("cfg_obrigatoriedade_campos")) || {}; } catch { return {}; }
  })();
  const lista = cfg[st] || cfg[String(st)] || [];
  return CARACTERISTICAS_PRODUTO.filter(c => lista.includes("_todosBloco_" + c.campo));
}

// true = pode seguir. false = mostra o que falta (item por item), abre o primeiro e devolve false.
window.validarCaracteristicasProduto = function (acao) {
  const exig = _caracteristicasExigidas();
  if (!exig.length) return true;
  const faltas = [];
  document.querySelectorAll("#blocosProdutosContainer .main-container").forEach(bloco => {
    const nome = (bloco.querySelector('[id^="titulo-accordion-"]')?.textContent || "").trim() || "Item";
    const amb = bloco.querySelector("input[data-id-grupo]")?.value?.trim() || "";
    const falta = exig.filter(c => !bloco.querySelector(`input[name="${c.campo}"]`)?.value);
    if (falta.length) {
      faltas.push({ bloco, txt: `${nome}${amb ? " (" + amb + ")" : ""}: ${falta.map(c => c.rotulo).join(" e ")}` });
      falta.forEach(c => bloco.querySelector(`.carac-wrap[data-carac="${c.campo}"]`)?.classList.add("carac-falta"));
    }
  });
  if (!faltas.length) return true;
  // abre o primeiro item que falta, na aba Características
  const b = faltas[0].bloco;
  const col = b.querySelector(".accordion-collapse");
  if (col && !col.classList.contains("show") && window.bootstrap?.Collapse) window.bootstrap.Collapse.getOrCreateInstance(col).show();
  const aba = b.querySelector('[data-bs-target$="-aba4"]');
  if (aba && window.bootstrap?.Tab) window.bootstrap.Tab.getOrCreateInstance(aba).show();
  setTimeout(() => b.scrollIntoView({ behavior: "smooth", block: "start" }), 150);
  const msg = `Para ${acao}, preencha as características do produto (aba "Características" de cada item):<br><br>`
    + faltas.map(f => "• " + f.txt.replace(/</g, "&lt;")).join("<br>");
  if (typeof mostrarPopupCustomizado === "function") mostrarPopupCustomizado("Faltam características do produto", msg, "warning");
  else alert(msg.replace(/<br>/g, "\n"));
  return false;
};

// Botões de PDF: confere antes de gerar (fase de captura = antes do onclick do botão)
const _BOTOES_PDF_CARAC = {
  "btn-visualizar-proposta": "gerar a proposta (PDF)",
  "btn-folha-projeto":       "gerar a folha de projeto",
  "btn-folha-ordem-servico": "gerar a ordem de serviço",
  "btn-etapas-processo":     "gerar as etapas do processo",
  "btn-historico-producao":  "gerar o relatório de entrega / instalação",
};
document.addEventListener("click", e => {
  const btn = e.target.closest?.("button[id]");
  if (!btn || !_BOTOES_PDF_CARAC[btn.id]) return;
  if (!window.validarCaracteristicasProduto(_BOTOES_PDF_CARAC[btn.id])) {
    e.preventDefault(); e.stopImmediatePropagation();
  }
}, true);

// estilo: opção marcada e destaque do que falta
(() => {
  const st = document.createElement("style");
  st.textContent = `.carac-op{font-size:12px;padding:5px 10px}
.carac-wrap.carac-falta .carac-op{border-color:#f59e0b}
.carac-wrap.carac-falta>label::after{content:" · obrigatório";color:#b45309;text-transform:none;letter-spacing:0}`;
  document.head.appendChild(st);
})();
document.addEventListener('input', function (e) {
  const input = e.target;
  if (input.matches('input[name]') && !_CAMPOS_NAO_FINANCEIROS.has(input.name)) {
    const bloco = input.closest('.main-container');
    if (bloco && bloco.id) {
      preencherValoresFinanceiros(bloco.id);
    }
  }
});

// Adiciona checkbox acima do textarea de resumo (só uma vez por grupo)
function inserirCheckboxResumo(idSuffix) {
  const textarea = document.getElementById(`resumo-${idSuffix}`);
  if (!textarea) return;

  if (!document.getElementById(`checkboxResumoManual-${idSuffix}`)) {
    const div = document.createElement("div");
    div.className = "mb-1";
    div.innerHTML = `
      <label class="form-check-label" style="font-size:0.93em">
        <input type="checkbox" class="form-check-input me-1" id="checkboxResumoManual-${idSuffix}">
        Editar manualmente
      </label>
    `;
    textarea.parentNode.insertBefore(div, textarea);

    // Ao focar ou desfocar, ativa modo manual
    textarea.addEventListener("focus", () => {
      document.getElementById(`checkboxResumoManual-${idSuffix}`).checked = true;
    });
    textarea.addEventListener("blur", () => {
      document.getElementById(`checkboxResumoManual-${idSuffix}`).checked = true;
    });
  }
}

// Função para atualizar resumo do grupo
function atualizarResumoDoGrupo(idSuffix) {
  
}


// Pare aqui
// Mapeamento: interno -> label visível
const labelsParametros = {
  miudezas: "Miudezas",
  gasto_operacional: "Gastos Operacionais",
  impostos: "Impostos",
  margem_seguranca: "Margem de Segurança",
  comissao_arquiteta: "Comissão Arquiteta",
  margem_negociacao: "Margem de Negociação",
  numero_montantes: "Nº de Montantes / Fixações",
  altura_montante: "Altura do Montante",
  numero_protecoes: "Número de Proteções / Altura do Vidro",
  margem_lucro: "Margem de Lucro",
  descricao: "Metragem / Unidade(s)",
  equipe_mo_botao:    "Equipe MO Botão",
  ritmo_mo_botao:     "Ritmo MO Botão (un/dia)",
  equipe_mo_garra:    "Equipe MO Garra",
  ritmo_mo_garra:     "Ritmo MO Garra (un/dia)",
  equipe_mo_calha:    "Equipe MO Calha Infinity",
  ritmo_mo_calha:     "Ritmo MO Calha Infinity (m/dia)",
  equipe_mo_vidro_bg: "Equipe MO Vidro Botão/Garra",
  ritmo_mo_vidro_bg:  "Ritmo MO Vidro Botão/Garra (un/dia)",
  equipe_mo_vidro_h:  "Equipe MO Vidro Montante H",
  ritmo_mo_vidro_h:   "Ritmo MO Vidro Montante H (un/dia)",
  equipe_mo_vidro_ci: "Equipe MO Vidro Calha Infinity",
  ritmo_mo_vidro_ci:  "Ritmo MO Vidro Calha Infinity (un/dia)"
};

// Ordem para exibição no front
const ordemParametros = [
  "miudezas",
  "gasto_operacional",
  "impostos",
  "margem_seguranca",
  "comissao_arquiteta",
  "margem_negociacao",
  "numero_montantes",
  "altura_montante",
  "numero_protecoes",
  "margem_lucro",
  "descricao",
  "equipe_mo_botao",
  "ritmo_mo_botao",
  "equipe_mo_garra",
  "ritmo_mo_garra",
  "equipe_mo_calha",
  "ritmo_mo_calha",
  "equipe_mo_vidro_bg",
  "ritmo_mo_vidro_bg",
  "equipe_mo_vidro_h",
  "ritmo_mo_vidro_h",
  "equipe_mo_vidro_ci",
  "ritmo_mo_vidro_ci"
];

// ----------------------------
// Função principal
// ----------------------------
function criarBlocoDeProposta(nomeGrupo = "", ambiente = "") {
  const idSuffix = `bloco-${blocoIndex++}`;
  const container = document.getElementById("blocosProdutosContainer");
  if (!container) {
    console.warn("❌ Container #blocosProdutosContainer não encontrado.");
    return idSuffix;
  }

  const estaEditandoModelo = window.location.pathname.includes("editarModelo.html");
  // Quem vê custo, mínimo e sugerido (Ajustes → Perfis); padrão: admin
  const isAdmin = window.Permissoes ? window.Permissoes.pode("verCustos") : (localStorage.getItem("usuarioTipo") || "") === "admin";

  const camposFinanceiros = [
    { label: "Custo Total de Material", name: "custoTotalMaterial" },
    { label: "Valor Mínimo",            name: "precoMinimo"        },
    { label: "Valor Sugerido",          name: "precoSugerido"      },
  ];

  const bloco = document.createElement("div");
  bloco.className = "main-container position-relative mb-4";
  bloco.id = idSuffix;

  bloco.innerHTML = `
    <div class="accordion" id="accordion-${idSuffix}">
      <div class="accordion-item">
        <h2 class="accordion-header" id="heading-${idSuffix}">
          <div class="d-flex align-items-center justify-content-between px-2 w-100">
            <button class="accordion-button collapsed flex-grow-1" type="button"
              data-bs-toggle="collapse"
              data-bs-target="#collapse-${idSuffix}"
              aria-expanded="false"
              aria-controls="collapse-${idSuffix}">
              <span id="titulo-accordion-${idSuffix}">
                ${nomeGrupo || `Grupo (${idSuffix})`}
              </span>
            </button>
            <div class="d-flex align-items-center gap-2 ms-4">
              <input type="text" class="form-control form-control-sm" placeholder="Ambiente"
                value="${ambiente || ""}" data-id-grupo="${idSuffix}" title="Digite o nome do ambiente"
                ${estaEditandoModelo ? 'style="display:none;"' : ''}>
              <button class="btn btn-outline-danger btn-sm" type="button" onclick="removerBloco('${idSuffix}')" title="Excluir grupo">Excluir</button>
              <button class="btn btn-outline-secondary btn-sm" type="button" onclick="duplicarBlocoViaDOM('${idSuffix}')" title="Duplicar grupo">Duplicar</button>
              <button class="btn btn-outline-primary btn-sm" type="button" onclick="copiarCodigoApontamento('${idSuffix}', this)" title="Copiar o código do produto para o app de apontamento (no lugar do QR code)"${estaEditandoModelo ? ' style="display:none;"' : ''}>Código</button>
            </div>
          </div>
        </h2>
        <div id="collapse-${idSuffix}" class="accordion-collapse collapse" data-bs-parent="#accordion-${idSuffix}">
          <div class="accordion-body">
            <div class="row g-3">
              <div class="col-lg-4">
                <ul class="nav nav-tabs">
                  <li class="nav-item">
                    <button class="nav-link active" data-bs-toggle="tab" data-bs-target="#${idSuffix}-aba1">Parâmetros</button>
                  </li>
                  <li class="nav-item">
                    <button class="nav-link" data-bs-toggle="tab" data-bs-target="#${idSuffix}-aba2">Valores R$</button>
                  </li>
                   <!-- [CAMPO NOVO] Botão da aba Informações -->
                  <li class="nav-item">
                    <button class="nav-link" data-bs-toggle="tab" data-bs-target="#${idSuffix}-aba3">Prazos</button>
                  </li>
                  <li class="nav-item">
                    <button class="nav-link" data-bs-toggle="tab" data-bs-target="#${idSuffix}-aba4" title="Características do produto">Características</button>
                  </li>
                </ul>
                <div class="tab-content pt-3">
                  <div class="tab-pane fade show active" id="${idSuffix}-aba1">
                    <form class="row g-2">
                      ${ordemParametros.map(param => `
                        <div class="col-6">
                          <label class="form-label">${labelsParametros[param]}</label>
                          <input type="text" name="${param}" class="form-control form-control-sm"
                            ${(!estaEditandoModelo && !["altura_montante", "numero_montantes", "numero_protecoes", "descricao", "comissao_arquiteta", "margem_negociacao","margem_seguranca","margem_lucro","equipe_mo_botao","ritmo_mo_botao","equipe_mo_garra","ritmo_mo_garra","equipe_mo_calha","ritmo_mo_calha","equipe_mo_vidro_bg","ritmo_mo_vidro_bg","equipe_mo_vidro_h","ritmo_mo_vidro_h","equipe_mo_vidro_ci","ritmo_mo_vidro_ci"].includes(param))
                              ? "readonly style='background:#f3f3f3'" : ""}>
                        </div>
                      `).join("")}
                    </form>
                  </div>
                  <div class="tab-pane fade" id="${idSuffix}-aba2">
                    <form class="row g-2">
                      ${camposFinanceiros.map(campo => `
                        <div class="col-12">
                          <label class="form-label">${campo.label}</label>
                          <input type="text" name="${campo.name}" class="form-control form-control-sm"
                            ${!estaEditandoModelo ? "readonly style='background:#f3f3f3'" : ""}>
                        </div>
                      `).join("")}
                    </form>
                  </div>
                  
               <div class="tab-pane fade" id="${idSuffix}-aba3">
  <form class="row g-2">

    <!-- Prazo: número de dias -->
    <div class="col-12">
      <label class="form-label fw-semibold mb-1" style="font-size:11px;text-transform:uppercase;letter-spacing:.04em;color:#555;">Prazo (dias úteis)</label>
      <div class="input-group input-group-sm">
        <input type="number" name="previsaoEntrega" class="form-control form-control-sm" placeholder="Ex: 15" min="1" style="max-width:90px;">
        <span class="input-group-text" style="font-size:11px;color:#666;">dias úteis</span>
      </div>
    </div>

    <!-- Separador -->
    <div class="col-12"><hr class="my-1" style="border-color:#e0e0e0;"></div>

    <!-- Opções de texto -->
    <div class="col-12 informacoes-produto-wrapper">
      <label class="form-label fw-semibold mb-1" style="font-size:11px;text-transform:uppercase;letter-spacing:.04em;color:#555;">Condição</label>
      <div class="d-grid gap-1 mb-2 opcoes-informacoes-produto" style="grid-template-columns:1fr 1fr;display:grid;">
        ${_htmlBotoesCondicao()}
      </div>
      <textarea
        name="informacoesProduto"
        class="form-control form-control-sm"
        rows="2"
        placeholder="Texto da condição de prazo"
        data-valor-original=""
        style="font-size:11px;resize:none;"
      ></textarea>
    </div>

    <!-- Separador -->
    <div class="col-12"><hr class="my-1" style="border-color:#e0e0e0;"></div>

    <!-- Datas de referência por item: um marcador por condição (só um fica marcado; marca sozinho pela condição).
         Salvo em parametros.referenciaPrazo = contrato | projeto | instalacao | vidros | fornecedor | personalizado -->
    <div class="col-12 ref-prazo-wrap">
      <label class="form-label fw-semibold mb-1" style="font-size:11px;text-transform:uppercase;letter-spacing:.04em;color:#555;">Datas de Referência <span style="text-transform:none;letter-spacing:0;font-weight:400;color:#64748b;">· marque de qual data o prazo conta</span> <button type="button" title="Histórico de mudanças (PDV e Produção)" data-campo="referenciaPrazo" onclick="verHistoricoCaracteristica(this)" style="width:16px;height:16px;border-radius:50%;border:1px solid #cbd5e1;background:#f8fafc;color:#475569;font:italic 700 10px/14px Georgia,serif;padding:0;cursor:pointer;flex:none;display:inline-block;vertical-align:middle;margin-left:4px;text-transform:none;">i</button></label>
      <input type="hidden" name="referenciaPrazo" value="">
      <input type="hidden" name="usarAssinaturaProjetoRef" value="nao">
      <div class="d-flex flex-column" style="gap:4px;">
        ${_htmlCardsRefPrazo()}
      </div>
      <div class="ref-prazo-final" style="font-size:11px;color:#334155;margin-top:6px;" title="Data marcada + prazo em dias úteis (sem fins de semana e feriados)"></div>
    </div>

  </form>
</div>
                  <div class="tab-pane fade" id="${idSuffix}-aba4">
                    ${_htmlCaracteristicas()}
                  </div>
                </div>
              </div>
              <div class="col-lg-8 grupo-tabela position-relative">
                <div class="input-group mb-3">
                  <input id="input-${idSuffix}" type="text" class="form-control form-control-sm"
                         placeholder="Pesquisar e incluir produto..."
                         oninput="mostrarSugestoes(this, '${idSuffix}')">
                  <button class="btn btn-primary btn-sm" type="button" onclick="incluirProduto('${idSuffix}')">Incluir</button>
                </div>
                <div id="sugestoes-${idSuffix}" class="tabela-sugestoes position-absolute bg-white shadow-sm" style="z-index:1000;"></div>
                <div class="table-responsive">
                  <table id="tabela-${idSuffix}" class="table table-sm table-bordered">
                    <thead class="table-light">
                      <tr>
                        <th>Utilização</th>
                        <th>Descrição</th>
                        <th>Custo Final</th>
                        <th>Custo Unit.</th>
                        <th>Código Omie</th>
                        <th>Unidade</th>
                        <th>Qtd.</th>
                        <th>Qtd. Des.</th>
                        <th style="white-space:nowrap;">Dt. Alt.</th>
                        <th>Ação</th>
                      </tr>
                    </thead>
                    <tbody ondragover="event.preventDefault();" ondrop="handleDrop(event)"></tbody>
                    <tfoot>
                      <tr>
                        <td colspan="2"><strong>Total</strong></td>
                        <td colspan="8"><strong>R$ 0,00</strong></td>
                      </tr>
                    </tfoot>
                  </table>
                  <div class="mt-3">
                    <textarea id="resumo-${idSuffix}" class="form-control form-control-sm" rows="6"></textarea>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  container.appendChild(bloco);
  atualizarPrazoBloco(bloco);

  const tbody = bloco.querySelector("tbody");
  if (tbody) {
    const observer = new MutationObserver(() => atualizarResumoDoGrupo(idSuffix));
    observer.observe(tbody, { childList: true, subtree: true });

    // Drag-and-drop
    const dragObserver = new MutationObserver(() => {
      const linhas = tbody.querySelectorAll("tr");
      linhas.forEach(linha => {
        if (!linha.hasAttribute("draggable")) {
          linha.setAttribute("draggable", "true");
          linha.addEventListener("dragstart", () => linha.classList.add("dragging"));
          linha.addEventListener("dragend", () => {
            linha.classList.remove("dragging");
            atualizarResumoDoGrupo(idSuffix);
          });
        }
      });
    });
    dragObserver.observe(tbody, { childList: true, subtree: true });
  }

  // Altura montante reativa
  const inputAltura = bloco.querySelector(`input[name='altura_montante']`);
  if (inputAltura) {
    inputAltura.addEventListener("input", () => atualizarResumoDoGrupo(idSuffix));
  }

  setTimeout(() => {
    if (typeof ativarRecalculoEmTodasTabelas === "function") ativarRecalculoEmTodasTabelas();
    if (typeof preencherValoresFinanceiros === "function") preencherValoresFinanceiros(idSuffix);
    if (typeof simularFocusEBlurEmTodosCamposFormula === "function") simularFocusEBlurEmTodosCamposFormula();
    atualizarResumoDoGrupo(idSuffix); // primeira renderização
  }, 1000);

  if (window.location.pathname.includes("criar.html")) {
    setTimeout(() => {
      atualizarPrecosOmieNaDOM();
    }, 1000);
  }

  return idSuffix;
}



function ativarInputsDescricaoComDelay() {
  setTimeout(() => {
    const inputs = document.querySelectorAll('input[type="text"][name="descricao"].form-control.form-control-sm');

    inputs.forEach(input => {
      // Dispara eventos de input e change para "reativar" lógicas ligadas a eles
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));

      // Se quiser forçar algum valor, por exemplo, limpar ou reatribuir o mesmo texto:
      input.value = input.value; // Reatribui o próprio valor para forçar reatividade
    });

    console.log(`✅ ${inputs.length} inputs de descrição reativados após 1s`);
  }, 500);
}



// Função de drop que move as linhas
function handleDrop(event) {
  event.preventDefault();
  const dragged = document.querySelector(".dragging");
  const targetRow = event.target.closest("tr");
  if (!dragged || !targetRow || dragged === targetRow) return;

  const tbody = targetRow.closest("tbody");
  const rows = Array.from(tbody.querySelectorAll("tr"));
  const fromIndex = rows.indexOf(dragged);
  const toIndex = rows.indexOf(targetRow);

  if (fromIndex < toIndex) {
    targetRow.after(dragged);
  } else {
    targetRow.before(dragged);
  }
}



function ativarRecalculoEmTodasTabelas() {
  const tabelas = document.querySelectorAll("table[id^='tabela-bloco-']");
 

  tabelas.forEach((tabela, index) => {


    const atualizarLinha = (linha, tentativa = 0) => {
      const custoFinalCell = linha.querySelector(".custo-unitario");
      const custoUnitarioCell = linha.querySelector(".venda-unitaria");
      const inputQuantidade = linha.querySelector("input.quantidade");

      if (!custoFinalCell || !custoUnitarioCell || !inputQuantidade) {
        if (tentativa < 1) {
          console.warn("⚠️ Elemento ausente na linha. Tentando novamente em 2 segundos...", { custoFinalCell, custoUnitarioCell, inputQuantidade });
          setTimeout(() => atualizarLinha(linha, tentativa + 1), 2000);
        } else {
          console.error("❌ Elementos ainda ausentes após nova tentativa:", { custoFinalCell, custoUnitarioCell, inputQuantidade });
        }
        return;
      }

      const quantidade = parseFloat(inputQuantidade.value.replace(",", ".") || 1);

      const custoUnitario = parseFloat(

        custoUnitarioCell.textContent.replace("R$", "").replace(",", ".") ||
        0
      );

      const custoFinal = custoUnitario * quantidade;
      custoFinalCell.textContent = `R$ ${custoFinal.toFixed(2)}`;

     
    };

    const atualizarTotalTabela = (tabela) => {
      let total = 0;
      tabela.querySelectorAll("tbody tr").forEach(linha => {
        const valorStr = linha.querySelector(".custo-unitario")?.textContent?.replace("R$", "").replace(",", ".");
        const valor = parseFloat(valorStr || 0);
        total += valor;
      });
      const totalCell = tabela.querySelector("tfoot td strong");
      if (totalCell) {
        totalCell.textContent = `R$ ${total.toFixed(2)}`;
     
      }
    };

    // Escuta mudanças no campo .quantidade
    tabela.querySelectorAll("input.quantidade").forEach(input => {
      const linha = input.closest("tr");
      if (!linha) {
        console.warn("⚠️ Linha não encontrada para input.quantidade");
        return;
      }

     input.addEventListener("input", () => {
    atualizarLinha(linha);
    atualizarTotalTabela(tabela);

  const grupoId = tabela.id.replace("tabela-", ""); // ex: "tabela-bloco-0" → "bloco-0"
  console.log("📦 Grupo ID:", grupoId);

  preencherValoresFinanceiros(grupoId);
});


      atualizarLinha(linha); // Executa ao carregar

    });

    // Salva valor original de custo unitário
    tabela.querySelectorAll("tbody tr").forEach(linha => {
      const cell = linha.querySelector(".venda-unitaria");
      if (cell && !cell.dataset.valorOriginal) {
        const val = cell.textContent.replace("R$", "").replace(",", ".").trim();
        cell.dataset.valorOriginal = parseFloat(val || 0);
      
      }
    });

    atualizarTotalTabela(tabela); // Total inicial
    adicionarTotalizadoresPorAmbienteComAgrupamento();
  });
}

// Propaga #dataPedidoAssinado para todos os grupos ao alterar o campo global
document.addEventListener("change", function (e) {
  if (e.target.id !== "dataPedidoAssinado") return;
  const valor = e.target.value;
  document.querySelectorAll('.tab-pane input[name="dataPedidoAssinado"]').forEach(input => {
    input.value = valor;
  });
});

// ── Código de apontamento: "pedido-item" (ex.: 26203-3), digitado no app de apontamento no lugar do QR ──
// O item é o mesmo "Item N" do sistema de produção: conta os Produtos Acabados de todos os grupos, na ordem
// (grupo sem Produto Acabado conta como 1). O app de produção resolve o código pelo pedido salvo.
const _SEM_APONT = ['vidro', 'instalacao', 'servico de instalacao', 'despesa de viagem / logistica', 'despesas de viagem / logistica', 'servico de terceiros'];
const _semAcentoCod = s => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase();
window.codigosApontamento = function () {
  const num = (document.getElementById('numeroPedido')?.value || '').trim();
  const out = []; let idx = 0;
  document.querySelectorAll("table[id^='tabela-bloco-']").forEach(t => {
    const gid = t.id.replace('tabela-', '').trim();
    const acabados = Array.from(t.querySelectorAll('tbody tr'))
      .filter(tr => !tr.querySelector('td[colspan]') && !tr.classList.contains('extra-summary-row') && tr.querySelectorAll('td').length >= 2)
      .map(tr => { const td = tr.querySelectorAll('td');
        return { uso: (td[0].querySelector('textarea')?.value ?? td[0].textContent).trim(), nome: td[1].textContent.trim() }; })
      .filter(x => x.uso === 'Produto Acabado' && x.nome && x.nome !== '-')
      .map(x => x.nome);
    const titulo = document.getElementById('titulo-accordion-' + gid)?.textContent?.trim() || '';
    for (const nome of acabados.length ? acabados : [titulo]) {
      idx++;
      const n = _semAcentoCod(nome);
      out.push({ grupoId: gid, item: idx, nome, acabado: acabados.length > 0, codigo: num && num !== '-' ? `${num}-${idx}` : null,
        semApontamento: _SEM_APONT.includes(n) || n.includes('faturamento direto') });
    }
  });
  return out;
};

// ── Código offline (U3…): os mesmos dados do QR, compactados, para colar no app sem precisar de internet ──
// Formato: "U3" + base64url de [flags][idProposta][idGrupo][texto][soma]
//   flags: 1 = idProposta é ObjectId (12 bytes), 2 = idGrupo é ObjectId, 4 = texto comprimido (deflate-raw)
//   id que não é ObjectId vai como texto terminado em \0; texto = nome\0pedido\0cliente\0ambiente (ambiente vazio = nome)
//   soma: soma dos bytes anteriores % 256 (o app recusa código cortado ou alterado)
// O app de apontamento (app-producao/public/apontamento.html, decode) lê sem internet.
window.codigoOfflineDoQr = async function (textoUM2) {
  const [prop, grupo, nome, p, c, a] = String(textoUM2).slice(4).split('|');
  const enc = new TextEncoder();
  const partes = []; let flags = 0;
  const id = (s, bit) => {
    if (/^[0-9a-f]{24}$/i.test(s)) { flags |= bit; partes.push(Uint8Array.from(s.match(/../g).map(h => parseInt(h, 16)))); }
    else partes.push(enc.encode(s + '\0'));
  };
  id(prop, 1); id(grupo, 2);
  let txt = enc.encode([nome, p, c, a === nome ? '' : a].join('\0'));
  try {
    const z = new Uint8Array(await new Response(new Blob([txt]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
    if (z.length < txt.length) { txt = z; flags |= 4; }
  } catch (_) { /* navegador sem CompressionStream: vai sem comprimir */ }
  const corpo = [Uint8Array.of(flags), ...partes, txt];
  const tot = new Uint8Array(corpo.reduce((n, x) => n + x.length, 0) + 1);
  let o = 0; for (const x of corpo) { tot.set(x, o); o += x.length; }
  tot[o] = tot.subarray(0, o).reduce((s, b) => (s + b) % 256, 0);
  let bin = ''; tot.forEach(b => bin += String.fromCharCode(b));
  return 'U3' + btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

// Texto do QR (UM2) de um produto do grupo, montado pelo mesmo gerador do PDF (gerarPdfmake.js)
function _textoQrDoItem(x, lista) {
  if (typeof qrApontamentoGrupo !== 'function') throw new Error('Abra o orçamento pela tela de edição para gerar o código.');
  const doGrupo = lista.filter(y => y.grupoId === x.grupoId);
  const g = {
    grupoId: x.grupoId,
    nomeGrupo: document.getElementById('titulo-accordion-' + x.grupoId)?.textContent?.trim() || x.grupoId,
    itens: doGrupo.filter(y => y.acabado).map(y => ({ utilizacao: 'Produto Acabado', nomeBruto: y.nome, descricao: y.nome })),
  };
  const numeroPedido = document.getElementById('numeroPedido')?.value?.trim() || '-';
  const nomeCliente = (document.querySelector('input.razaoSocial')?.value || '').trim() || '-';
  return qrApontamentoGrupo(g, { numeroPedido, nomeCliente })[doGrupo.indexOf(x)]?.texto || null;
}

async function _copiarTexto(txt) {
  try { await navigator.clipboard.writeText(txt); return true; }
  catch (_) {
    const ta = Object.assign(document.createElement('textarea'), { value: txt });
    ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy'); ta.remove(); return ok;
  }
}

// Botão "Código" do grupo: copia o código offline do produto (com vários Produtos Acabados, mostra a lista)
window.copiarCodigoApontamento = async function (grupoId, botao) {
  document.getElementById('pop-cod-apont')?.remove();
  const lista = window.codigosApontamento();
  if (!lista.length || !lista[0].codigo) return alert('Este orçamento ainda não tem número de pedido: o código de apontamento só existe depois que vira pedido.');
  const doGrupo = lista.filter(x => x.grupoId === grupoId);
  const copiar = async (x, alvo) => {
    let cod;
    try {
      const texto = _textoQrDoItem(x, lista);
      if (!texto) return alert('Este produto não tem apontamento de produção.');
      cod = await window.codigoOfflineDoQr(texto);
    } catch (e) { return alert(e.message || 'Não consegui gerar o código.'); }
    if (await _copiarTexto(cod)) {
      const antes = alvo.textContent; alvo.textContent = 'Copiado!'; alvo.disabled = true;
      alvo.title = cod;
      setTimeout(() => { alvo.textContent = antes; alvo.disabled = false; }, 2000);
    } else prompt('Copie o código:', cod);
  };
  if (!doGrupo.some(x => !x.semApontamento)) return alert('Este grupo não tem produto com apontamento de produção (vidro, instalação, serviço ou faturamento direto).');
  if (doGrupo.length === 1) return copiar(doGrupo[0], botao);

  // Vários produtos no grupo: lista para escolher qual copiar
  const pop = document.createElement('div');
  pop.id = 'pop-cod-apont';
  pop.style.cssText = 'position:absolute;z-index:2000;background:#fff;border:1px solid #cbd5e1;border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.15);padding:8px;min-width:280px;max-width:420px';
  pop.innerHTML = '<div style="font-size:12px;color:#475569;margin-bottom:6px">Código para colar no app de apontamento (funciona sem internet):</div>' +
    doGrupo.map((x, i) => `<div style="display:flex;align-items:center;gap:8px;padding:4px 0;border-top:${i ? '1px solid #eef2f7' : '0'}">
      <span style="flex:1;font-size:12px">Item ${x.item} — ${x.nome.replace(/[<>&]/g, '')}</span>
      ${x.semApontamento ? '<span style="font-size:11px;color:#94a3b8">sem apontamento</span>'
        : `<button type="button" class="btn btn-sm btn-outline-primary" data-i="${i}">Copiar</button>`}</div>`).join('');
  const r = botao.getBoundingClientRect();
  pop.style.top = (r.bottom + window.scrollY + 4) + 'px';
  pop.style.left = Math.max(8, r.right + window.scrollX - 300) + 'px';
  document.body.appendChild(pop);
  pop.querySelectorAll('button[data-i]').forEach(b => b.onclick = () => copiar(doGrupo[+b.dataset.i], b));
  setTimeout(() => document.addEventListener('click', function fechar(ev) {
    if (!pop.contains(ev.target)) { pop.remove(); document.removeEventListener('click', fechar); }
  }), 0);
};
