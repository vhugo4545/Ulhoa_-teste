// ── Folha de projeto ───────────────────────────────────────────────────────────
// Gera as folhas de impressão no padrão dos modelos "Com fixação", "Sem fixação" e "Vertical" (A4, moldura e carimbo
// com as medidas exatas, em pontos, tiradas dos PDFs dos modelos). Dentro de cada folha entra o projeto (imagem ou PDF).
// Botão: "Visualizar FOLHA DE PROJETO" em Folhas de impressão (editar.html). Tudo roda no navegador.
(function () {
  "use strict";

  const FONTE_CARIMBO = "Verdana, Geneva, sans-serif";
  const FONTE_ROTULO = "'Artifakt Element', Calibri, 'Segoe UI', Arial, sans-serif";
  const FONTE_PLANTA = "Calibri, 'Segoe UI', Arial, sans-serif";

  // Cada célula do carimbo: rótulo (x, y de cima, tamanho) e a caixa onde o valor é centralizado e quebrado em linhas
  const celula = (rotulo, rx, ry, caixa, tam) => ({ rotulo, rx, ry, caixa, tam });

  const MODELOS = {
    com: {
      nome: "Com fixação", paisagem: true, W: 841.89, H: 595.28,
      retangulos: [[28.3, 467.7, 813.4, 566.9], [28.3, 28.3, 813.4, 467.7]],
      linhas: [[307.6, 498.2, 630.9, 498.2], [307.7, 467.7, 307.7, 566.9], [442.1, 531.4, 442.1, 566.9],
               [630.9, 467.7, 630.9, 566.9], [725.4, 531.4, 725.4, 566.9], [307.7, 531.4, 813.4, 531.4]],
      logo: [43.5, 479.7, 298.7, 550.6],
      carimbo: [28.3, 467.7, 813.4, 566.9],              // caixa do carimbo (para baixar só ele em PNG)
      // cabeçalho da folha: item (nº do PDV) + nome; embaixo dele a área e, abaixo, o prazo do item; QR à direita; o projeto ocupa o resto da moldura
      cab: { rot: [51.7, 43.2, 18], nomeFim: 690, area: [51.7, 67, 690, 83], prazo: [51.7, 84, 690, 100], qr: [701, 34, 801, 134] },
      area: [40, 104, 801, 430],
      cel: {
        cliente: celula("CLIENTE :", 309.7, 472, [309.7, 482, 629, 497.5], 10),
        endereco: celula("ENDEREÇO :", 309.6, 500.3, [309.6, 511, 629, 530.5], 10),
        fixacao: celula("TIPO DE FIXAÇÃO", 723.5, 471.9, [633, 482, 811.5, 530], 10),
        pedido: celula("PEDIDO Nº :", 309.7, 533.6, [309.7, 545, 440, 565.5], 10),
        desenho: celula("DESENHO :", 444.1, 533.5, [444.1, 545, 629, 565.5], 10),
        data: celula("DATA :", 632.9, 533.5, [632.9, 545, 723.5, 565.5], 10),
        folha: celula("FOLHA :", 727.4, 533.5, [727.4, 545, 811.5, 565.5], 10),
      },
      tamRotuloFixacao: 8,
      campos: ["item", "fixacao", "acabamento"],
    },
    sem: {
      nome: "Sem fixação", paisagem: true, W: 841.89, H: 595.28,
      retangulos: [[28.4, 497.9, 813.6, 567.3], [28.4, 28.2, 813.7, 497.8]],
      linhas: [[307.1, 498.4, 307.1, 567.1], [435.2, 531.4, 435.2, 566.9], [556.1, 498.4, 556.1, 531.6],
               [623.4, 531.8, 623.4, 567.3], [729.6, 531.4, 729.6, 566.9], [307.3, 531.4, 813.5, 531.4]],
      logo: [41.1, 504.5, 296.3, 559],
      carimbo: [28.4, 497.9, 813.6, 567.3],
      cab: { rot: [35.1, 44.8, 18], nomeFim: 690, area: [35.1, 67, 690, 83], prazo: [35.1, 84, 690, 100], qr: [701, 34, 801, 134] },
      area: [40, 104, 801, 398],
      cel: {
        cliente: celula("CLIENTE :", 309.1, 502.1, [309.1, 511.5, 554, 530.5], 10),
        endereco: celula("ENDEREÇO :", 559.3, 501.3, [559.3, 513, 811.5, 530.5], 10),
        pedido: celula("PEDIDO Nº :", 308.3, 533.3, [308.3, 545, 433, 565.5], 10),
        desenho: celula("DESENHO :", 437.2, 533.5, [437.2, 545, 621, 565.5], 10),
        data: celula("DATA :", 625.4, 533.9, [625.4, 545, 727.5, 565.5], 10),
        folha: celula("FOLHA :", 731.6, 533.5, [731.6, 545, 811.5, 565.5], 10),
      },
      campos: ["itens", "acabamento"],
    },
    ver: {
      nome: "Vertical", paisagem: false, W: 595.28, H: 841.89,
      retangulos: [[28.3, 28.3, 566.9, 822]],
      linhas: [[28.3, 754, 567.1, 754], [254.9, 754, 254.9, 822.7], [254.9, 787.2, 566.9, 787.2], [377, 754, 377, 787.2],
               [341.8, 787.2, 341.8, 822.7], [440.1, 787, 440.1, 822.5], [502, 786.6, 502, 822]],
      logo: [33.7, 762.1, 240.9, 816.6],
      carimbo: [28.3, 754, 566.9, 822],
      cab: { rot: [40, 40, 14], nomeFim: 465, area: [40, 62, 465, 79], prazo: [40, 81, 465, 98], qr: [475, 32, 555, 112] },
      area: [40, 106, 555, 745],
      cel: {
        cliente: celula("CLIENTE :", 256.9, 755.7, [256.9, 766, 375.5, 786.5], 8),
        endereco: celula("ENDEREÇO :", 379, 756.9, [379, 766, 565.5, 786.5], 8),
        pedido: celula("PEDIDO Nº :", 256.9, 790.4, [256.9, 799, 340.5, 821.5], 8),
        desenho: celula("DESENHO :", 343.8, 790.1, [343.8, 799, 438.6, 821.5], 8),
        data: celula("DATA :", 442.1, 789.9, [442.1, 799, 500.5, 821.5], 8),
        folha: celula("FOLHA :", 504, 789.4, [504, 799, 565.5, 821.5], 8),
      },
      campos: ["item"],
    },
  };

  const esc = (t) => String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  // ── Texto que sempre cabe: quebra em linhas e, se preciso, reduz a fonte (nunca corta no meio da célula) ──
  let _cv = null;
  const larguraPt = (texto, tamPt, fam) => {
    _cv = _cv || document.createElement("canvas");
    const ctx = _cv.getContext("2d");
    ctx.font = tamPt + "pt " + fam;
    return ctx.measureText(texto).width * 0.75;           // px → pt
  };

  // cortarPalavra=false: se uma palavra sozinha não cabe na linha, devolve null (quem chama reduz a fonte em vez de partir a palavra)
  function quebrar(texto, larg, tam, fam, cortarPalavra) {
    // quebra de linha pedida de propósito ("\n"): cada trecho é ajustado separado
    if (/\n/.test(String(texto))) {
      const partes = String(texto).split(/\n+/).map((p) => quebrar(p, larg, tam, fam, cortarPalavra));
      return partes.some((p) => p === null) ? null : [].concat(...partes);
    }
    const medir = (t) => larguraPt(t, tam, fam);
    const palavras = String(texto).replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
    const linhas = [];
    let atual = "";
    for (let p of palavras) {
      const tent = atual ? atual + " " + p : p;
      if (medir(tent) <= larg) { atual = tent; continue; }
      if (atual) { linhas.push(atual); atual = ""; }
      if (!cortarPalavra && medir(p) > larg) return null;
      // palavra maior que a linha (só no último recurso): quebra por letras
      while (medir(p) > larg && p.length > 1) {
        let i = p.length - 1;
        while (i > 1 && medir(p.slice(0, i)) > larg) i--;
        linhas.push(p.slice(0, i));
        p = p.slice(i);
      }
      atual = p;
    }
    if (atual) linhas.push(atual);
    return linhas;
  }

  const ALTURA_LINHA = 1.16;
  function ajustar(texto, larg, alt, max, min, fam) {
    const margem = larg * 0.96;                              // folga: a impressão pode medir um pouco diferente
    // 1º tenta manter as palavras inteiras (reduzindo a fonte); 2º, se nada coube, aceita partir palavra comprida
    for (const cortar of [false, true]) {
      for (let t = max; t >= min - 1e-6; t -= 0.5) {
        const linhas = quebrar(texto, margem, t, fam, cortar);
        if (linhas && linhas.length * t * ALTURA_LINHA <= alt) return { linhas, tam: t };
      }
    }
    // não coube nem no menor tamanho: fica no menor e termina com "…" na última linha que couber
    let linhas = quebrar(texto, margem, min, fam, true);
    const max_l = Math.max(1, Math.floor(alt / (min * ALTURA_LINHA)));
    let cortado = false;
    if (linhas.length > max_l) {
      cortado = true;
      linhas = linhas.slice(0, max_l);
      let ult = linhas[max_l - 1];
      while (ult.length > 1 && larguraPt(ult + "…", min, fam) > margem) ult = ult.slice(0, -1);
      linhas[max_l - 1] = ult + "…";
    }
    return { linhas, tam: min, cortado };
  }

  // Quais campos vão sair cortados com "…" mesmo na menor fonte (para avisar antes de gerar)
  const NOMES = { cliente: "Cliente", endereco: "Endereço", pedido: "Pedido Nº", desenho: "Desenho", fixacao: "Tipo de fixação", acabamento: "Acabamento" };
  function camposCortados(m, valores) {
    const cortados = [];
    Object.entries(m.cel).forEach(([chave, c]) => {
      const v = valores[chave];
      if (!v) return;
      const [a, b, e, f] = c.caixa;
      if (ajustar(v, e - a, f - b, c.tam, c.tam <= 8 ? 5 : 6, FONTE_CARIMBO).cortado) cortados.push(NOMES[chave]);
    });
    if (valores.acabamento && m.campos.includes("acabamento")) {
      const larg = 801 - 51.7 - larguraPt("ACABAMENTO", 18, FONTE_ROTULO) - 10;
      if (ajustar(valores.acabamento, larg, 25, 12, 6, FONTE_CARIMBO).cortado) cortados.push(NOMES.acabamento);
    }
    return cortados;
  }

  // ── Lista de itens (quando a folha tem vários itens): caixa por cima do projeto, que pode ser movida e redimensionada ──
  function listaPadrao(m, lista) {
    const [a, b, c, e] = m.area;
    const w = Math.min(300, (c - a) * 0.45);
    return { x: a + 6, y: b + 6, w, h: Math.min(e - b - 12, 20 + lista.length * 14) };
  }
  const listaLinhas = (lista) => lista.map((it) => `${String(it.item).padStart(2, "0")} · ${it.nome}${it.area ? " — " + it.area : ""}`);
  // conteúdo da caixa: título + uma linha por item, com a fonte reduzida até caber na caixa
  function listaInner(lista, w, h) {
    const larg = (w - 8) * 0.96, alt = h - 7;
    let t = 11, linhas = [];
    for (; t >= 4; t -= 0.5) {
      linhas = [];
      listaLinhas(lista).forEach((l) => linhas.push(...quebrar(l, larg, t, FONTE_CARIMBO, true)));
      if ((linhas.length + 1.2) * t * ALTURA_LINHA <= alt) break;
    }
    t = Math.max(4, t);
    return `<div class="fp-lista-t" style="font-size:${t}pt">ITENS</div><div class="fp-lista-l" style="font-size:${t}pt">${esc(linhas.join("\n"))}</div>`;
  }

  // ── Uma folha em HTML (posições em pt, como no modelo) ──
  function htmlFolha(m, d, ult) {
    const W = m.W, H = m.H;
    let svg = "";
    m.retangulos.forEach(([a, b, c, e]) => { svg += `<rect x="${a}" y="${b}" width="${c - a}" height="${e - b}" fill="none" stroke="#000" stroke-width="0.5"/>`; });
    m.linhas.forEach(([a, b, c, e]) => { svg += `<line x1="${a}" y1="${b}" x2="${c}" y2="${e}" stroke="#000" stroke-width="0.5"/>`; });

    let html = `<section class="pag${ult ? " ultima" : ""}" style="width:${(W - 0.09).toFixed(2)}pt;height:${(H - 0.09).toFixed(2)}pt">`;

    // projeto: vem primeiro para ficar sempre ATRÁS da moldura, do carimbo e dos textos.
    // Com posição ajustada na pré-visualização (d.pos, em pt) vai exatamente ali; sem ela, cabe inteiro e centralizado na moldura.
    if (d.imagem) {
      const p = d.pos;
      if (p) html += `<img class="abs fp-imagem" src="${d.imagem}" alt="" style="left:${p.x}pt;top:${p.y}pt;width:${p.w}pt;height:${p.h}pt">`;
      else {
        const [a, b, c, e] = m.area;
        html += `<div class="abs proj" style="left:${a}pt;top:${b}pt;width:${c - a}pt;height:${e - b}pt"><img src="${d.imagem}" alt=""></div>`;
      }
    }
    html += `<svg class="abs" style="left:0;top:0" width="${W}pt" height="${H}pt" viewBox="0 0 ${W} ${H}">${svg}</svg>`;

    // logo
    const [lx, ly, lx1, ly1] = m.logo;
    // a logo cabe na caixa mantendo a proporção (sem esticar); centralizada
    html += `<div class="abs fp-logo" style="left:${lx}pt;top:${ly}pt;width:${(lx1 - lx).toFixed(1)}pt;height:${(ly1 - ly).toFixed(1)}pt;display:flex;align-items:center;justify-content:center"><img src="${d.logo}" alt="" style="display:block;max-width:100%;max-height:100%;width:auto;height:auto"></div>`;

    // cada informação da folha pode ser arrastada sozinha na pré-visualização: d.mover = { id: { dx, dy } } (deslocamento em pt)
    // ids: itemNum ("ITEM 01"), itemNome, area, prazo, qr, acabRot ("ACABAMENTO"), acabVal (o acabamento digitado), planta
    const mv = (id) => { const o = (d.mover && d.mover[id]) || {}; return { dx: +o.dx || 0, dy: +o.dy || 0 }; };
    const pos = (id, x, y) => { const o = mv(id); return `data-fpm="${id}" style="left:${+(x + o.dx).toFixed(2)}pt;top:${+(y + o.dy).toFixed(2)}pt;`; };
    // rótulos grandes (item / itens / planta / acabamento) — o texto digitado vem logo depois
    const rotulo = (txt, x, y, tam, fam, id) => `<div class="abs rot" ${pos(id, x, y)}font:${tam}pt ${fam}">${esc(txt)}</div>`;
    const complemento = (rot, x, y, tam, fam, valor, xmax, ymax, id) => {
      if (!valor) return "";
      const x0 = x + larguraPt(rot, tam, fam) + 10;
      const caixa = [x0, y, xmax, ymax];
      const aj = ajustar(valor, caixa[2] - caixa[0], caixa[3] - caixa[1], 12, 6, FONTE_CARIMBO);
      return `<div class="abs val esq" ${pos(id, x0, y)}width:${xmax - x0}pt;height:${ymax - y}pt;font-size:${aj.tam}pt">${esc(aj.linhas.join("\n"))}</div>`;
    };
    // cabeçalho: ITEM nº (numeração do PDV) + nome do item, ÁREA, PRAZO DO ITEM e QR do item
    const h = m.cab;
    // vários itens: um QR por item, lado a lado no canto direito (quebra em linhas), cada um com o nº do item embaixo
    const qrs = (d.qrs || []).filter((q) => q.svg);
    const gradeQr = qrs.length > 1 ? (() => {
      const tam = m.paisagem ? 72 : 60, gap = 6, rotH = 10, cols = Math.min(qrs.length, m.paisagem ? 4 : 2);
      const larg = cols * tam + (cols - 1) * gap;
      return { tam, gap, rotH, cols, larg, x: h.qr[2] - larg, y: h.qr[1] };
    })() : null;
    const fimTxt = gradeQr ? Math.min(h.nomeFim, gradeQr.x - 8) : h.nomeFim;   // textos do cabeçalho não passam por baixo dos QRs
    const rotItem = m === MODELOS.sem ? (d.itens || "ITENS") : (d.item || (m === MODELOS.com ? "ITEM 01" : ""));
    if (rotItem) {
      html += rotulo(rotItem, h.rot[0], h.rot[1], h.rot[2], FONTE_ROTULO, "itemNum");
      if (d.itemNome) {
        const x0 = h.rot[0] + larguraPt(rotItem, h.rot[2], FONTE_ROTULO) + 12, y0 = h.rot[1] - 2, y1 = h.rot[1] + h.rot[2] + 8;
        const aj = ajustar(d.itemNome, fimTxt - x0, y1 - y0, 12, 6, FONTE_CARIMBO);
        html += `<div class="abs val esq" ${pos("itemNome", x0, y0)}width:${fimTxt - x0}pt;height:${y1 - y0}pt;font-size:${aj.tam}pt">${esc(aj.linhas.join("\n"))}</div>`;
      }
    }
    const linhaCab = (txt, [a, b, e, f], id) => {
      e = Math.min(e, fimTxt);
      const aj = ajustar(txt, e - a, f - b, 10, 6, FONTE_CARIMBO);
      return `<div class="abs val esq" ${pos(id, a, b)}width:${e - a}pt;height:${f - b}pt;font-size:${aj.tam}pt">${esc(aj.linhas.join("\n"))}</div>`;
    };
    // área e prazo um embaixo do outro, logo abaixo do nome do item (sem área, o prazo sobe para a primeira linha)
    const linhasCab = [d.area && ["area", "ÁREA: " + d.area], d.prazo && ["prazo", "PRAZO DO ITEM: " + d.prazo], d.carac && ["carac", d.carac.toUpperCase()]].filter(Boolean);
    // até 2 linhas: as caixas do modelo; com 3, o mesmo espaço dividido em três
    const alt3 = (h.prazo[3] - h.area[1]) / 3;
    const caixas = linhasCab.length < 3 ? [h.area, h.prazo] : [0, 1, 2].map((i) => [h.area[0], h.area[1] + i * alt3, h.area[2], h.area[1] + (i + 1) * alt3]);
    linhasCab.forEach(([id, t], i) => { html += linhaCab(t, caixas[i], id); });
    if (gradeQr) {
      const g = gradeQr, linhasQr = Math.ceil(qrs.length / g.cols);
      html += `<div class="abs" ${pos("qr", g.x, g.y)}width:${g.larg}pt;height:${linhasQr * (g.tam + g.rotH) + (linhasQr - 1) * g.gap}pt">` +
        qrs.map((q, i) => {
          const cx = (i % g.cols) * (g.tam + g.gap), cy = Math.floor(i / g.cols) * (g.tam + g.rotH + g.gap);
          return `<div style="position:absolute;left:${cx}pt;top:${cy}pt;width:${g.tam}pt;background:#fff">` +
            `<div style="width:${g.tam}pt;height:${g.tam}pt">${q.svg}</div>` +
            `<div style="text-align:center;font:bold 7.5pt ${FONTE_CARIMBO};line-height:${g.rotH}pt;white-space:nowrap">ITEM ${esc(String(q.item).padStart(2, "0"))}</div></div>`;
        }).join("") + `</div>`;
    } else if (d.qr) html += `<div class="abs" ${pos("qr", h.qr[0], h.qr[1])}background:#fff;width:${h.qr[2] - h.qr[0]}pt;height:${h.qr[3] - h.qr[1]}pt">${d.qr}</div>`;

    if (m === MODELOS.com) {
      html += rotulo("ACABAMENTO", 51.7, 437.9, 18, FONTE_ROTULO, "acabRot");
      html += complemento("ACABAMENTO", 51.7, 437.9, 18, FONTE_ROTULO, d.acabamento, 801, 463, "acabVal");
    } else if (m === MODELOS.sem) {
      html += rotulo("PLANTA", 46.1, 408, 16, FONTE_PLANTA, "planta");
      html += rotulo("ACABAMENTO", 42.3, 468.9, 18, FONTE_ROTULO, "acabRot");
      html += complemento("ACABAMENTO", 42.3, 468.9, 18, FONTE_ROTULO, d.acabamento, 801, 495, "acabVal");
    }

    // carimbo: rótulos fixos + valores quebrados/ajustados dentro de cada célula
    Object.entries(m.cel).forEach(([chave, c]) => {
      const tamRot = chave === "fixacao" ? (m.tamRotuloFixacao || 8) : c.tam;
      html += `<div class="abs rotc" style="left:${c.rx}pt;top:${c.ry}pt;font-size:${tamRot}pt">${esc(c.rotulo)}</div>`;
      const valor = d[chave];
      if (!valor) return;
      const [a, b, e, f] = c.caixa;
      const aj = ajustar(valor, e - a, f - b, c.tam, c.tam <= 8 ? 5 : 6, FONTE_CARIMBO);   // células estreitas (vertical) descem até 5 pt antes de cortar
      html += `<div class="abs val" style="left:${a}pt;top:${b}pt;width:${e - a}pt;height:${f - b}pt;font-size:${aj.tam}pt">${esc(aj.linhas.join("\n"))}</div>`;
    });
    // vários itens na mesma folha: a lista fica por cima de tudo
    if (d.lista && d.lista.length > 1) {
      const p = d.listaPos || listaPadrao(m, d.lista);
      html += `<div class="abs fp-lista" style="left:${p.x}pt;top:${p.y}pt;width:${p.w}pt;height:${p.h}pt">${listaInner(d.lista, p.w, p.h)}</div>`;
    }
    return html + "</section>";
  }

  // Documento completo (uma folha por item de "folhas"); abre a impressão ao carregar
  function montarHtml(modeloChave, folhas, logo, cabecalho, autoImprimir) {
    const m = MODELOS[modeloChave];
    const css = `
      @page { size: A4 ${m.paisagem ? "landscape" : "portrait"}; margin: 0; }
      * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      html, body { margin: 0; padding: 0; background: #fff; }
      .pag { position: relative; overflow: hidden; background: #fff; page-break-after: always; break-after: page; }
      .pag.ultima { page-break-after: auto; break-after: auto; }
      .abs { position: absolute; }
      .rot { color: #000; white-space: nowrap; line-height: 1; }
      .rotc { font-family: ${FONTE_CARIMBO}; color: #000; white-space: nowrap; line-height: 1; }
      .val { font-family: ${FONTE_CARIMBO}; color: #000; display: flex; align-items: center; justify-content: center;
             text-align: center; white-space: pre; line-height: ${ALTURA_LINHA}; overflow: hidden; }
      .val.esq { justify-content: flex-start; text-align: left; }
      .proj { display: flex; align-items: center; justify-content: center; }
      .proj img { max-width: 100%; max-height: 100%; width: auto; height: auto; object-fit: contain; }
      .fp-imagem { max-width: none; max-height: none; }
      .fp-lista { background: #fff; border: 0.5pt solid #000; padding: 3pt 4pt; overflow: hidden; font-family: ${FONTE_CARIMBO}; color: #000; box-sizing: border-box; }
      .fp-lista-t { font-weight: 700; line-height: ${ALTURA_LINHA}; }
      .fp-lista-l { white-space: pre; line-height: ${ALTURA_LINHA}; }
      @media screen { body { background: #e5e7eb; } .pag { margin: 12px auto; box-shadow: 0 2px 10px rgba(0,0,0,.25); } }
      @media print { .pag { margin: 0; box-shadow: none; } }`;
    const n = folhas.length;
    const corpo = folhas.map((f, i) => htmlFolha(m, Object.assign({}, cabecalho, f, {
      logo, folha: f.folha || String(i + 1).padStart(2, "0") + "/" + String(n).padStart(2, "0"),
    }), i === n - 1)).join("");
    const script = autoImprimir
      ? `<script>window.addEventListener("load",function(){var im=[].slice.call(document.images);Promise.all(im.map(function(i){return i.complete?1:new Promise(function(r){i.onload=i.onerror=r;});})).then(function(){setTimeout(function(){window.print();},400);});});<\/script>`
      : "";
    return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Folha de projeto - Pedido ${esc(cabecalho.pedido || "")}</title><style>${css}</style></head><body>${corpo}${script}</body></html>`;
  }

  // ── Dados do pedido que está aberto no editar.html ──
  const valorDe = (id) => (document.getElementById(id)?.value || "").trim();
  function dadosDoPedido() {
    const rua = valorDe("ruaObra") || valorDe("rua"), num = valorDe("numeroObra") || valorDe("numero");
    const bairro = valorDe("bairroObra") || valorDe("bairro"), cidade = valorDe("cidadeObra") || valorDe("cidade");
    const comp = valorDe("complementoObra") || valorDe("complemento"), uf = valorDe("estadoObra") || valorDe("estado");
    const endereco = [[rua, num].filter(Boolean).join(", "), comp, bairro, [cidade, uf].filter(Boolean).join("/")].filter(Boolean).join(" - ");
    const cliente = (document.querySelector("input.razaoSocial")?.value || document.querySelector("input.razaoSocial")?.dataset?.valorOriginal || "").trim();
    const hoje = new Date();
    const data = String(hoje.getDate()).padStart(2, "0") + "/" + String(hoje.getMonth() + 1).padStart(2, "0") + "/" + String(hoje.getFullYear()).slice(-2);
    return {
      cliente, endereco, pedido: valorDe("numeroPedido"), data,
      desenho: (localStorage.getItem("usuarioNome") || localStorage.getItem("nomeUsuario") || "").trim(),
    };
  }

  // ── Projeto: imagem direto; PDF vira imagem (leitor de PDF carregado só quando precisa) ──
  const lerComoDataUrl = (file) => new Promise((ok, erro) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.onerror = () => erro(fr.error); fr.readAsDataURL(file); });
  async function carregarPdfJs() {
    if (window.pdfjsLib) return;
    await new Promise((ok, erro) => {
      const s = document.createElement("script");
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
      s.onload = ok; s.onerror = () => erro(new Error("Não consegui carregar o leitor de PDF. Confira a internet ou use uma imagem."));
      document.head.appendChild(s);
    });
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  }
  async function projetoParaImagem(file, pagina) {
    if (!file) return "";
    if (/^image\//.test(file.type)) return lerComoDataUrl(file);
    if (file.type !== "application/pdf") throw new Error(`"${file.name}" não é imagem nem PDF.`);
    await carregarPdfJs();
    const pdf = await window.pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
    const n = Math.min(Math.max(1, parseInt(pagina, 10) || 1), pdf.numPages);
    const pg = await pdf.getPage(n);
    const v0 = pg.getViewport({ scale: 1 });
    const v = pg.getViewport({ scale: Math.min(3, 2400 / Math.max(v0.width, v0.height)) });
    const cv = document.createElement("canvas");
    cv.width = Math.round(v.width); cv.height = Math.round(v.height);
    const ctx = cv.getContext("2d");
    // PNG sem fundo: a página do PDF é desenhada sobre transparente (no PNG baixado não sobra fundo branco)
    await pg.render({ canvasContext: ctx, viewport: v, background: "rgba(0,0,0,0)" }).promise;
    return cv.toDataURL("image/png");
  }
  async function logoDataUrl() {
    try { if (typeof carregarLogoBase64 === "function") { const b = await carregarLogoBase64("../js/logo.jpg"); if (b) return b; } } catch (_) {}
    return new URL("../js/logo.jpg", window.location.href).href;
  }

  // ── Itens do pedido: a numeração é a do PDV (a mesma da OS e do apontamento: "pedido-item", ex.: 26203-3) ──
  // O QR da folha é a etiqueta UM2 da OS (ver montarFolhas): o app de apontamento só lê UP1/U3/UM0-2, não links.
  const URL_PRODUCAO = "https://app-producao-b843a894d7ea.herokuapp.com/";
  function itensDoPedido() {
    const base = typeof window.codigosApontamento === "function" ? window.codigosApontamento() : [];
    return base.map((c) => {
      const gid = c.grupoId;
      const area = (document.querySelector(`input[data-id-grupo='${gid}'][placeholder='Ambiente']`)?.value || document.getElementById("titulo-accordion-" + gid)?.textContent || "").trim();
      const prazo = (document.querySelector(`#${gid}-aba3 input[name="previsaoEntrega"]`)?.value || "").trim();
      const carac = window.caracteristicasTexto ? window.caracteristicasTexto(gid) : "";
      return { item: c.item, nome: c.nome, area, prazo, codigo: c.codigo, carac };
    });
  }
  const prazoTexto = (p) => (/^\d+$/.test(String(p || "")) ? p + " dias úteis" : String(p || ""));
  const dataBR = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ""); return m ? `${m[3]}/${m[2]}/${m[1].slice(2)}` : ""; };
  const hojeISO = () => { const h = new Date(); return h.getFullYear() + "-" + String(h.getMonth() + 1).padStart(2, "0") + "-" + String(h.getDate()).padStart(2, "0"); };
  async function qrSvg(texto, nivel = "M") {
    try {
      if (!window.qrcode) await new Promise((ok, erro) => { const s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js"; s.onload = ok; s.onerror = erro; document.head.appendChild(s); });
      // UTF-8: sem isso a biblioteca grava "ç", "Á"... como bytes inválidos e o celular diz "nenhum dado utilizável"
      const qr = window.qrcode, bytesAntes = qr.stringToBytes;
      if (qr.stringToBytesFuncs && qr.stringToBytesFuncs["UTF-8"]) qr.stringToBytes = qr.stringToBytesFuncs["UTF-8"];
      let q; try { q = qr(0, nivel); q.addData(texto); q.make(); } finally { qr.stringToBytes = bytesAntes; }
      const n = q.getModuleCount(); let p = "";
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) p += `M${c},${r}h1v1h-1z`;
      return `<svg viewBox="-4 -4 ${n + 8} ${n + 8}" width="100%" height="100%" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg"><path d="${p}" fill="#000"/></svg>`;
    } catch (_) { return ""; }       // sem internet para carregar a biblioteca do QR: a folha sai sem QR
  }

  // ── Pré-visualização: mostra a folha e deixa mover/redimensionar o projeto à vontade (sempre atrás dos elementos) ──
  const tamanhoImagem = (src) => new Promise((ok) => { const im = new Image(); im.onload = () => ok({ w: im.naturalWidth || 1, h: im.naturalHeight || 1 }); im.onerror = () => ok({ w: 1, h: 1 }); im.src = src; });
  // posição padrão: cabe inteira e centralizada na moldura do projeto (igual à folha sem ajuste)
  function encaixar(m, nat) {
    const [a, b, c, e] = m.area;
    const s = Math.min((c - a) / nat.w, (e - b) / nat.h);
    const w = nat.w * s, h = nat.h * s;
    return { x: a + (c - a - w) / 2, y: b + (e - b - h) / 2, w, h };
  }
  const arred = (p) => ({ x: +p.x.toFixed(1), y: +p.y.toFixed(1), w: +p.w.toFixed(1), h: +p.h.toFixed(1) });

  // folha: dados já montados (sem imagem/lista). Devolve { img, lista } com as posições escolhidas, ou null se cancelou.
  async function preVisualizar(chave, m, folha, cabecalho, imagem, posImg, lista, posLista, titulo) {
    const nat = imagem ? await tamanhoImagem(imagem) : null;
    const objs = [];
    if (imagem) objs.push({ tipo: "img", sel: ".fp-imagem", pos: Object.assign({}, posImg || encaixar(m, nat)), ratio: nat.w / nat.h, cor: "#2563eb" });
    if (lista && lista.length > 1) objs.push({ tipo: "lista", sel: ".fp-lista", pos: Object.assign({}, posLista || listaPadrao(m, lista)), cor: "#16a34a" });
    const mover = JSON.parse(JSON.stringify(folha.mover || {}));     // deslocamento de cada informação (título, área, prazo, QR, acabamento…)
    const oImg = objs.find((o) => o.tipo === "img"), oLista = objs.find((o) => o.tipo === "lista");
    const logo = await logoDataUrl();
    const html = montarHtml(chave, [Object.assign({}, folha, { imagem, pos: oImg ? oImg.pos : null, lista, listaPos: oLista ? oLista.pos : null })], logo, cabecalho, false);

    return new Promise((resolver) => {
      const ov = document.createElement("div");
      ov.id = "popup-folha-previa";
      ov.style.cssText = "position:fixed;inset:0;background:rgba(17,24,39,.75);z-index:100000;display:flex;flex-direction:column;font-family:Inter,Arial,sans-serif;";
      const bt = (id, txt, cor, fundo) => `<button type="button" id="${id}" style="border:${fundo ? "none" : "1px solid #d1d5db"};background:${fundo || "#fff"};color:${cor};padding:9px 14px;border-radius:10px;cursor:pointer;font-weight:700;font-size:13px;">${txt}</button>`;
      const ajuda = [oImg ? "<b style='color:#2563eb'>imagem</b> (sempre atrás da moldura e do carimbo)" : "", oLista ? "<b style='color:#16a34a'>lista dos itens</b>" : ""].filter(Boolean).join(" e ");
      const ajudaTxt = "Clique e arraste <b style='color:#9333ea'>cada informação</b> separadamente (nº do item, nome, área, prazo, QR, “ACABAMENTO” e o acabamento) para mudar de lugar."
        + (ajuda ? ` Na ${ajuda}: arraste para mover e puxe um canto para mudar o tamanho.` : "");
      ov.innerHTML = `
        <div style="background:#fff;padding:10px 16px;display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;">
          <div style="flex:1 1 260px;min-width:0;">
            <div style="font-weight:700;font-size:15px;color:#111827;">${esc(titulo)}</div>
            <div style="font-size:12px;color:#4b5563;">${ajudaTxt}${oImg ? " Roda do mouse: zoom da imagem." : ""}</div>
          </div>
          ${oImg ? `<label style="display:flex;align-items:center;gap:6px;font-size:12px;color:#111827;"><input type="checkbox" id="fpv-prop" checked> Manter proporção</label>
          <span id="fpv-tam" style="font-size:12px;color:#6b7280;min-width:90px;"></span>${bt("fpv-encaixar", "Encaixar na moldura", "#111827")}` : ""}
          ${oLista ? bt("fpv-lista-pad", "Lista no padrão", "#111827") : ""}
          ${bt("fpv-txt-pad", "Textos no lugar padrão", "#111827")}
          ${bt("fpv-cancelar", "Cancelar", "#111827")}
          ${bt("fpv-aplicar", "Aplicar", "#fff", "#b45309")}
        </div>
        <div id="fpv-palco" style="flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:16px;overflow:hidden;">
          <div id="fpv-moldura" style="position:relative;box-shadow:0 6px 30px rgba(0,0,0,.4);background:#fff;">
            <iframe id="fpv-frame" style="position:absolute;left:0;top:0;border:0;transform-origin:0 0;background:#fff;"></iframe>
          </div>
        </div>`;
      document.body.appendChild(ov);

      const PX = 96 / 72;                                    // pt → px
      const largPx = m.W * PX, altPx = m.H * PX;
      const palco = ov.querySelector("#fpv-palco"), moldura = ov.querySelector("#fpv-moldura"), frame = ov.querySelector("#fpv-frame");
      frame.style.width = largPx + "px"; frame.style.height = altPx + "px";
      const escalar = () => {
        const s = Math.min((palco.clientWidth - 32) / largPx, (palco.clientHeight - 32) / altPx);
        const e = Math.max(0.2, s);
        frame.style.transform = `scale(${e})`;
        moldura.style.width = largPx * e + "px"; moldura.style.height = altPx * e + "px";
      };
      window.addEventListener("resize", escalar);
      escalar();

      const sair = (res) => { window.removeEventListener("resize", escalar); document.removeEventListener("keydown", tecla); ov.remove(); resolver(res); };
      const tecla = (e) => { if (e.key === "Escape") sair(null); };
      document.addEventListener("keydown", tecla);
      ov.querySelector("#fpv-cancelar").onclick = () => sair(null);
      ov.querySelector("#fpv-aplicar").onclick = () => sair({ img: oImg ? arred(oImg.pos) : undefined, lista: oLista ? arred(oLista.pos) : undefined, mover });

      frame.onload = () => {
        const doc = frame.contentDocument;
        const st = doc.createElement("style");
        // na pré-visualização só a imagem, a lista e as alças recebem o mouse; o resto (moldura, textos) fica "transparente" ao clique
        st.textContent = `html,body{overflow:hidden;background:#fff!important}.pag{margin:0!important;box-shadow:none!important}
          .pag *{pointer-events:none}.pag .fp-imagem,.pag .fp-lista,.pag [data-fpm]{pointer-events:auto;cursor:move;user-select:none;-webkit-user-drag:none}
          .pag [data-fpm]{outline:1px dashed rgba(147,51,234,.35);outline-offset:1px}.pag [data-fpm].fp-on{outline:1.5px solid #9333ea;background:rgba(147,51,234,.06)}
          .fp-caixa{position:absolute;border:1.5px dashed;pointer-events:none;z-index:50}
          .fp-alca{position:absolute;width:12px;height:12px;background:#fff;border:2px solid;border-radius:3px;pointer-events:auto;z-index:51}`;
        doc.head.appendChild(st);
        const pag = doc.querySelector(".pag");
        if (!pag) return;
        const tamInfo = ov.querySelector("#fpv-tam");
        objs.forEach((o) => {
          o.el = doc.querySelector(o.sel);
          if (o.tipo === "img" && o.el) o.el.draggable = false;
          o.caixa = doc.createElement("div"); o.caixa.className = "fp-caixa"; o.caixa.style.borderColor = o.cor; pag.appendChild(o.caixa);
          o.cantos = [[-1, -1, "nwse-resize"], [1, -1, "nesw-resize"], [-1, 1, "nesw-resize"], [1, 1, "nwse-resize"]].map(([sx, sy, cur]) => {
            const a = doc.createElement("div"); a.className = "fp-alca"; a.style.cursor = cur; a.style.borderColor = o.cor; a.dataset.sx = sx; a.dataset.sy = sy; pag.appendChild(a); return a;
          });
        });
        const desenhar = (o) => {
          const p = o.pos;
          if (o.el) Object.assign(o.el.style, { left: p.x + "pt", top: p.y + "pt", width: p.w + "pt", height: p.h + "pt" });
          if (o.tipo === "lista" && o.el) o.el.innerHTML = listaInner(lista, p.w, p.h);     // refaz as linhas para caber no novo tamanho
          Object.assign(o.caixa.style, { left: p.x + "pt", top: p.y + "pt", width: p.w + "pt", height: p.h + "pt" });
          o.cantos.forEach((a) => {
            a.style.left = `calc(${p.x + (a.dataset.sx > 0 ? p.w : 0)}pt - 6px)`;
            a.style.top = `calc(${p.y + (a.dataset.sy > 0 ? p.h : 0)}pt - 6px)`;
          });
          if (o.tipo === "img" && tamInfo) tamInfo.textContent = "Tamanho: " + Math.round((p.w / encaixar(m, nat).w) * 100) + "%";
        };
        objs.forEach(desenhar);
        const pt = (e) => ({ x: e.clientX / PX, y: e.clientY / PX });   // dentro do iframe: px sem a escala → pt
        const prop = ov.querySelector("#fpv-prop");
        const MIN = 15;

        let arr = null;                                    // arrasto em andamento
        objs.forEach((o) => {
          if (o.el) o.el.addEventListener("pointerdown", (e) => {
            e.preventDefault(); o.el.setPointerCapture(e.pointerId);
            const p = pt(e); arr = { o, tipo: "mover", ox: p.x - o.pos.x, oy: p.y - o.pos.y };
          });
          o.cantos.forEach((a) => a.addEventListener("pointerdown", (e) => {
            e.preventDefault(); e.stopPropagation(); a.setPointerCapture(e.pointerId);
            const sx = +a.dataset.sx, sy = +a.dataset.sy, p = o.pos;
            // canto oposto fica parado
            arr = { o, tipo: "tam", sx, sy, ax: sx > 0 ? p.x : p.x + p.w, ay: sy > 0 ? p.y : p.y + p.h };
          }));
        });
        doc.addEventListener("pointermove", (e) => {
          if (!arr || arr.txt) return;
          const p = pt(e), o = arr.o, pos = o.pos;
          if (arr.tipo === "mover") { pos.x = p.x - arr.ox; pos.y = p.y - arr.oy; }
          else {
            let w = Math.max(MIN, (p.x - arr.ax) * arr.sx), h = Math.max(MIN, (p.y - arr.ay) * arr.sy);
            if (o.tipo === "img" && prop && prop.checked) { if (w / h > o.ratio) h = w / o.ratio; else w = h * o.ratio; }
            pos.w = w; pos.h = h;
            pos.x = arr.sx > 0 ? arr.ax : arr.ax - w;
            pos.y = arr.sy > 0 ? arr.ay : arr.ay - h;
          }
          desenhar(o);
        });
        // textos e QR: cada informação se move sozinha
        const grupo = (id) => Array.from(doc.querySelectorAll(`[data-fpm="${id}"]`));
        doc.querySelectorAll("[data-fpm]").forEach((el) => {
          el.dataset.x0 = parseFloat(el.style.left); el.dataset.y0 = parseFloat(el.style.top);   // posição já com o deslocamento atual
          el.addEventListener("pointerover", () => grupo(el.dataset.fpm).forEach((g) => g.classList.add("fp-on")));
          el.addEventListener("pointerout", () => { if (!arr) grupo(el.dataset.fpm).forEach((g) => g.classList.remove("fp-on")); });
          el.addEventListener("pointerdown", (e) => {
            e.preventDefault(); el.setPointerCapture(e.pointerId);
            const id = el.dataset.fpm, p = pt(e), o = mover[id] || { dx: 0, dy: 0 };
            arr = { txt: id, px: p.x, py: p.y, dx0: +o.dx || 0, dy0: +o.dy || 0, els: grupo(id) };
          });
        });
        doc.addEventListener("pointermove", (e) => {
          if (!arr || !arr.txt) return;
          const p = pt(e), dx = p.x - arr.px, dy = p.y - arr.py;
          mover[arr.txt] = { dx: +(arr.dx0 + dx).toFixed(1), dy: +(arr.dy0 + dy).toFixed(1) };
          arr.els.forEach((g) => { g.style.left = +g.dataset.x0 + dx + "pt"; g.style.top = +g.dataset.y0 + dy + "pt"; });
        });
        const soltar = () => {
          if (arr && arr.txt) arr.els.forEach((g) => { g.dataset.x0 = parseFloat(g.style.left); g.dataset.y0 = parseFloat(g.style.top); g.classList.remove("fp-on"); });
          arr = null;
        };
        ov.querySelector("#fpv-txt-pad").onclick = () => {
          doc.querySelectorAll("[data-fpm]").forEach((g) => {
            const o = mover[g.dataset.fpm] || {}, x = parseFloat(g.style.left) - (+o.dx || 0), y = parseFloat(g.style.top) - (+o.dy || 0);
            g.dataset.x0 = x; g.dataset.y0 = y; g.style.left = x + "pt"; g.style.top = y + "pt";
          });
          Object.keys(mover).forEach((k) => delete mover[k]);
        };
        doc.addEventListener("pointerup", soltar); doc.addEventListener("pointercancel", soltar);
        // roda do mouse: zoom da imagem em volta do cursor (mantém a proporção atual)
        if (oImg) doc.addEventListener("wheel", (e) => {
          e.preventDefault();
          const f = e.deltaY < 0 ? 1.08 : 1 / 1.08;
          const p = pt(e), pos = oImg.pos;
          const w = Math.max(MIN, pos.w * f), k = w / pos.w;
          pos.x = p.x - (p.x - pos.x) * k; pos.y = p.y - (p.y - pos.y) * k;
          pos.w = w; pos.h = pos.h * k;
          desenhar(oImg);
        }, { passive: false });
        if (prop) prop.onchange = () => { if (prop.checked) { oImg.pos.h = oImg.pos.w / oImg.ratio; desenhar(oImg); } };
        const enc = ov.querySelector("#fpv-encaixar");
        if (enc) enc.onclick = () => { oImg.pos = encaixar(m, nat); desenhar(oImg); };
        const lp = ov.querySelector("#fpv-lista-pad");
        if (lp) lp.onclick = () => { oLista.pos = listaPadrao(m, lista); desenhar(oLista); };
      };
      frame.srcdoc = html;
    });
  }

  // ── Baixar em PDF ou imagem (PNG): desenha cada folha num canvas (html2canvas) e, no PDF, junta as folhas (jsPDF) ──
  async function carregarScript(src, pronto) {
    if (pronto()) return;
    await new Promise((ok, erro) => {
      const s = document.createElement("script"); s.src = src; s.onload = ok;
      s.onerror = () => erro(new Error("Não consegui carregar " + src.split("/").pop() + ". Confira a internet."));
      document.head.appendChild(s);
    });
  }
  const baixarBlob = (blob, nome) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
  // PNG sem nenhum fundo branco: o branco (logo .jpg, imagem do projeto, caixa da lista) vira transparente;
  // quase branco fica parcialmente transparente, para não sobrar contorno claro
  function semBranco(cv) {
    const ctx = cv.getContext("2d"), img = ctx.getImageData(0, 0, cv.width, cv.height), p = img.data;
    for (let i = 0; i < p.length; i += 4) {
      const mn = Math.min(p[i], p[i + 1], p[i + 2]);
      if (mn >= 250) p[i + 3] = 0;
      else if (mn >= 235) p[i + 3] = Math.round(p[i + 3] * (250 - mn) / 15);
    }
    ctx.putImageData(img, 0, 0);
  }
  // folhas num iframe fora da tela, prontas para o html2canvas.
  // PNG sai com fundo transparente (só as linhas, textos, imagem e logo); o PDF sai com a folha branca
  async function frameExportar(html, m, png) {
    const fr = document.createElement("iframe");
    fr.style.cssText = `position:fixed;left:-20000px;top:0;width:${Math.ceil(m.W * 96 / 72) + 20}px;height:${Math.ceil(m.H * 96 / 72) + 20}px;border:0;`;
    document.body.appendChild(fr);
    try {
      await new Promise((ok) => { fr.onload = ok; fr.srcdoc = html; });
      const doc = fr.contentDocument;
      const fundo = png ? "transparent" : "#fff";
      const st = doc.createElement("style"); st.textContent = `html,body{background:${fundo}!important}.pag{margin:0!important;box-shadow:none!important;background:${fundo}!important}${png ? ".fp-lista{background:transparent!important}" : ""}`; doc.head.appendChild(st);
      await Promise.all(Array.from(doc.images).map((i) => (i.complete ? 1 : new Promise((r) => { i.onload = i.onerror = r; }))));
      if (doc.fonts && doc.fonts.ready) await doc.fonts.ready;
      return { fr, doc };
    } catch (e) { fr.remove(); throw e; }
  }

  // ── Baixar cada elemento da folha separado, em PNG sem fundo (carimbo, item, acabamento, QR…) ──
  // [id, nome no arquivo, o que aparece no PNG (filhos diretos da folha)]
  const ELEMENTOS = [
    ["carimbo", "Carimbo", "svg, .fp-logo, .rotc, .val:not([data-fpm])"],
    ["item", "Item", '[data-fpm="itemNum"], [data-fpm="itemNome"], [data-fpm="area"], [data-fpm="prazo"], [data-fpm="carac"]'],
    ["planta", "Planta", '[data-fpm="planta"]'],
    ["acabamento", "Acabamento", '[data-fpm="acabRot"], [data-fpm="acabVal"]'],
    ["qr", "QR code", '[data-fpm="qr"]'],
    ["lista", "Lista de itens", ".fp-lista"],
  ];
  // corta as bordas transparentes, deixando uma folga em volta (px); null se não sobrou nada visível
  function aparar(cv, folga) {
    const p = cv.getContext("2d").getImageData(0, 0, cv.width, cv.height).data;
    let x0 = cv.width, y0 = cv.height, x1 = -1, y1 = -1;
    for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) {
      if (p[(y * cv.width + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    if (x1 < 0) return null;
    x0 = Math.max(0, x0 - folga); y0 = Math.max(0, y0 - folga);
    x1 = Math.min(cv.width - 1, x1 + folga); y1 = Math.min(cv.height - 1, y1 + folga);
    const out = document.createElement("canvas"); out.width = x1 - x0 + 1; out.height = y1 - y0 + 1;
    out.getContext("2d").drawImage(cv, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
    return out;
  }
  async function exportarElementos(html, m, quais, nome) {
    await carregarScript("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js", () => window.html2canvas);
    const { fr, doc } = await frameExportar(html, m, true);
    let n = 0;
    try {
      const pags = Array.from(doc.querySelectorAll(".pag"));
      for (let i = 0; i < pags.length; i++) {
        const pag = pags[i], rp = pag.getBoundingClientRect(), filhos = Array.from(pag.children);
        for (const [id, rot, sel] of ELEMENTOS) {
          if (!quais.includes(id)) continue;
          const els = filhos.filter((el) => el.matches(sel));
          if (!els.length) continue;
          // região do elemento na folha (px de tela): o carimbo é a caixa fixa do modelo; o resto, a soma dos textos/QR
          let box;
          if (id === "carimbo") { const k = 96 / 72, [a, b, c, e] = m.carimbo; box = [a * k - 1, b * k - 1, c * k + 1, e * k + 1]; }
          else {
            box = [Infinity, Infinity, -Infinity, -Infinity];
            els.forEach((el) => { const r = el.getBoundingClientRect(); box = [Math.min(box[0], r.left), Math.min(box[1], r.top), Math.max(box[2], r.right), Math.max(box[3], r.bottom)]; });
            box = [box[0] - rp.left - 4, box[1] - rp.top - 4, box[2] - rp.left + 4, box[3] - rp.top + 4];
          }
          // só esse elemento aparece; o resto da folha (projeto, moldura, outros textos) fica escondido
          filhos.forEach((el) => { el.style.visibility = els.includes(el) ? "" : "hidden"; });
          const cv = await window.html2canvas(pag, { scale: 4, backgroundColor: null, useCORS: true, logging: false });
          const s = cv.width / rp.width;
          const x = Math.max(0, Math.floor(box[0] * s)), y = Math.max(0, Math.floor(box[1] * s));
          const w = Math.min(cv.width, Math.ceil(box[2] * s)) - x, h = Math.min(cv.height, Math.ceil(box[3] * s)) - y;
          if (w <= 0 || h <= 0) continue;
          const corte = document.createElement("canvas"); corte.width = w; corte.height = h;
          corte.getContext("2d").drawImage(cv, x, y, w, h, 0, 0, w, h);
          semBranco(corte);
          const fim = id === "carimbo" ? corte : aparar(corte, 8);
          if (!fim) continue;
          const blob = await new Promise((r) => fim.toBlob(r, "image/png"));
          baixarBlob(blob, nome + (pags.length > 1 ? " - folha " + String(i + 1).padStart(2, "0") : "") + " - " + rot + ".png");
          n++;
          await new Promise((r) => setTimeout(r, 350));
        }
      }
    } finally { fr.remove(); }
    if (!n) throw new Error("Esse elemento não aparece nas folhas (campo vazio ou sem QR).");
  }

  async function exportarFolhas(html, m, saida, nome) {
    await carregarScript("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js", () => window.html2canvas);
    if (saida === "pdf") await carregarScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js", () => window.jspdf);
    const { fr, doc } = await frameExportar(html, m, saida === "png");
    try {
      const pags = Array.from(doc.querySelectorAll(".pag"));
      const canvases = [];
      for (const p of pags) canvases.push(await window.html2canvas(p, { scale: 2.5, backgroundColor: saida === "png" ? null : "#ffffff", useCORS: true, logging: false }));
      if (saida === "png") {
        canvases.forEach(semBranco);
        for (let i = 0; i < canvases.length; i++) {
          const blob = await new Promise((r) => canvases[i].toBlob(r, "image/png"));
          baixarBlob(blob, nome + (canvases.length > 1 ? " - folha " + String(i + 1).padStart(2, "0") : "") + ".png");
          await new Promise((r) => setTimeout(r, 350));
        }
      } else {
        const ori = m.paisagem ? "landscape" : "portrait";
        const pdf = new window.jspdf.jsPDF({ orientation: ori, unit: "pt", format: "a4" });
        canvases.forEach((c, i) => { if (i) pdf.addPage("a4", ori); pdf.addImage(c.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, m.W, m.H); });
        pdf.save(nome + ".pdf");
      }
    } finally { fr.remove(); }
  }

  // ── Janelas: 1) escolher o modelo  2) quantidade de folhas e dados de cada uma ──
  const ESTILO_BTN = "width:100%;border:none;color:#fff;padding:14px 16px;border-radius:12px;cursor:pointer;font-size:14px;font-weight:600;";
  const ESTILO_IN = "width:100%;box-sizing:border-box;padding:7px 9px;border:1px solid #d1d5db;border-radius:8px;font-size:13px;font-family:inherit;";

  function janela(largura) {
    document.getElementById("popup-folha-projeto")?.remove();
    const ov = document.createElement("div");
    ov.id = "popup-folha-projeto";
    ov.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:flex-start;justify-content:center;z-index:99999;padding:16px;overflow-y:auto;";
    const box = document.createElement("div");
    box.style.cssText = `width:100%;max-width:${largura}px;background:#fff;border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,.25);padding:20px;font-family:Inter,Arial,sans-serif;margin:auto 0;`;
    ov.appendChild(box);
    ov.addEventListener("click", (e) => { if (e.target === ov) ov.remove(); });
    document.body.appendChild(ov);
    return { ov, box, fechar: () => ov.remove() };
  }

  function cabecalhoJanela(titulo, fechar) {
    return `<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px;">
      <h3 style="margin:0;font-size:18px;font-weight:700;color:#111827;">${esc(titulo)}</h3>
      <button type="button" data-fp="fechar" style="border:none;background:#e5e7eb;color:#111827;width:36px;height:36px;border-radius:10px;cursor:pointer;font-size:18px;font-weight:700;">×</button></div>`;
  }

  function abrirFolhaDeProjeto() {
    const j = janela(420);
    j.box.innerHTML = cabecalhoJanela("Folha de projeto: escolha o modelo", j.fechar) + `
      <div style="display:flex;flex-direction:column;gap:12px;">
        <button type="button" data-modelo="com" style="${ESTILO_BTN}background:#b45309;">Com fixação<br><span style="font-weight:400;font-size:12px;">A4 paisagem · item, acabamento e tipo de fixação</span></button>
        <button type="button" data-modelo="sem" style="${ESTILO_BTN}background:#92400e;">Sem fixação<br><span style="font-weight:400;font-size:12px;">A4 paisagem · itens, planta e acabamento</span></button>
        <button type="button" data-modelo="ver" style="${ESTILO_BTN}background:#78350f;">Vertical<br><span style="font-weight:400;font-size:12px;">A4 retrato · item, área e prazo no alto, carimbo no rodapé</span></button>
      </div>`;
    j.box.querySelector('[data-fp="fechar"]').onclick = j.fechar;
    j.box.querySelectorAll("[data-modelo]").forEach((b) => (b.onclick = () => formulario(j, b.dataset.modelo)));
  }

  function formulario(j, chave) {
    const m = MODELOS[chave];
    const d = dadosDoPedido();
    const faltando = [];
    if (!d.cliente) faltando.push("cliente");
    if (!d.pedido) faltando.push("número do pedido");
    if (!d.endereco) faltando.push("endereço da obra");
    if (!d.desenho) faltando.push("seu nome (DESENHO)");
    const longos = camposCortados(m, d);
    j.box.style.maxWidth = "640px";
    j.box.innerHTML = cabecalhoJanela("Folha de projeto · " + m.nome, j.fechar) + `
      <div style="font-size:12px;color:#374151;background:#f3f4f6;border-radius:10px;padding:10px 12px;margin-bottom:14px;line-height:1.5;">
        <b>Cliente:</b> ${esc(d.cliente) || "—"}<br><b>Endereço:</b> ${esc(d.endereco) || "—"}<br>
        <b>Pedido Nº:</b> ${esc(d.pedido) || "—"} · <b>Desenho:</b> ${esc(d.desenho) || "—"} · <b>Data:</b> ${esc(d.data)}
        ${faltando.length ? `<div style="color:#b45309;margin-top:4px;">Sem ${esc(faltando.join(", "))}: o campo sai em branco na folha.</div>` : ""}
        ${longos.length ? `<div style="color:#b91c1c;margin-top:4px;">Texto longo demais para a célula (${esc(longos.join(", "))}): vai sair cortado com “…”. Abrevie no pedido antes de gerar.</div>` : ""}
      </div>
      <label style="display:flex;align-items:center;gap:10px;font-size:13px;font-weight:600;color:#111827;margin-bottom:12px;">Quantidade de folhas
        <input type="number" id="fp-qtd" min="1" max="30" value="1" style="${ESTILO_IN}width:80px;"></label>
      <div id="fp-folhas" style="display:flex;flex-direction:column;gap:12px;max-height:55vh;overflow-y:auto;padding-right:4px;"></div>
      <div id="fp-erro" style="color:#b91c1c;font-size:12px;margin-top:10px;display:none;"></div>
      <div style="display:flex;gap:10px;margin-top:12px;">
        <button type="button" id="fp-voltar" style="flex:1;border:1px solid #d1d5db;background:#fff;color:#111827;padding:12px;border-radius:12px;cursor:pointer;font-weight:600;">Voltar</button>
        <button type="button" id="fp-gerar" style="flex:2;border:none;background:#b45309;color:#fff;padding:12px;border-radius:12px;cursor:pointer;font-weight:700;">Ver as folhas</button>
      </div>`;
    j.box.querySelector('[data-fp="fechar"]').onclick = j.fechar;
    j.box.querySelector("#fp-voltar").onclick = () => { j.box.style.maxWidth = "420px"; abrirFolhaDeProjeto(); };

    const lista = j.box.querySelector("#fp-folhas");
    const itens = itensDoPedido();
    const campo = (rot, id, ph, valor, tipo) => `<label style="display:block;font-size:11px;color:#4b5563;">${rot}<input type="${tipo || "text"}" data-c="${id}" placeholder="${esc(ph)}" value="${esc(valor || "")}" style="${ESTILO_IN}margin-top:3px;"></label>`;
    const opcoes = itens.map((it) => `<label style="display:flex;gap:6px;align-items:flex-start;font-size:12px;color:#111827;padding:2px 0;cursor:pointer;"><input type="checkbox" data-item="${esc(it.item)}" style="margin-top:2px;"> <span><b>${String(it.item).padStart(2, "0")}</b> · ${esc(it.nome)}${it.area ? ` <span style="color:#6b7280">(${esc(it.area)})</span>` : ""}</span></label>`).join("");
    const selecionados = (div) => itens.filter((it) => div.querySelector(`[data-item="${it.item}"]`)?.checked);
    const nn = (it) => String(it.item).padStart(2, "0");
    const unicos = (l) => [...new Set(l.filter(Boolean))];
    // os itens marcados preenchem item, nome, área e prazo (continuam editáveis); com vários, a folha leva a lista deles
    const preencher = (div, folhaNum) => {
      const sel = selecionados(div);
      const set = (c, v) => { const el = div.querySelector(`[data-c="${c}"]`); if (el) el.value = v || ""; };
      if (sel.length > 1) {
        set("item", "ITENS " + sel.map(nn).join(", "));
        set("itens", "ITENS " + sel.map(nn).join(", "));
        set("itemNome", "");
        set("area", unicos(sel.map((x) => x.area)).join(", "));
        set("prazo", unicos(sel.map((x) => prazoTexto(x.prazo))).join(" / "));
        set("carac", unicos(sel.map((x) => x.carac)).join(" / "));
        return;
      }
      const it = sel[0];
      set("item", it ? "ITEM " + nn(it) : (m === MODELOS.com ? "ITEM " + String(folhaNum).padStart(2, "0") : ""));
      set("itens", it ? "ITENS " + nn(it) : "ITENS");
      set("itemNome", it ? it.nome : "");
      set("area", it ? it.area : "");
      set("prazo", it ? prazoTexto(it.prazo) : "");
      set("carac", it ? it.carac : "");
    };
    const desenharLinhas = () => {
      const n = Math.min(30, Math.max(1, parseInt(j.box.querySelector("#fp-qtd").value, 10) || 1));
      const atuais = Array.from(lista.children);
      while (lista.children.length > n) lista.lastElementChild.remove();
      for (let i = lista.children.length; i < n; i++) {
        const div = document.createElement("div");
        div.style.cssText = "border:1px solid #e5e7eb;border-radius:12px;padding:12px;";
        const ant = atuais.length ? atuais[atuais.length - 1] : null;
        const herda = (c) => (ant?.querySelector(`[data-c="${c}"]`)?.value || "");
        const dois = "display:grid;grid-template-columns:1fr 1fr;gap:8px;";
        div.innerHTML = `<div style="font-size:12px;font-weight:700;color:#111827;margin-bottom:8px;">Folha ${String(i + 1).padStart(2, "0")}</div>
          <div style="display:grid;grid-template-columns:1fr 90px;gap:8px;align-items:end;margin-bottom:8px;">
            <label style="display:block;font-size:11px;color:#4b5563;">Projeto (imagem ou PDF)<input type="file" data-c="arquivo" accept="image/*,application/pdf" style="${ESTILO_IN}margin-top:3px;"></label>
            <label style="display:block;font-size:11px;color:#4b5563;">Página do PDF<input type="number" data-c="pagina" min="1" value="${i + 1}" style="${ESTILO_IN}margin-top:3px;"></label>
          </div>
          <div data-c="ajuste" style="display:none;align-items:center;gap:8px;flex-wrap:wrap;font-size:11px;color:#4b5563;margin:-2px 0 8px;">
            <span data-c="ajusteTxt"></span>
            <button type="button" data-c="ajustar" style="border:1px solid #b45309;background:#fff;color:#b45309;padding:5px 10px;border-radius:8px;cursor:pointer;font-weight:700;font-size:12px;">Ajustar na folha</button>
          </div>
          <div style="font-size:11px;color:#4b5563;margin-bottom:8px;">Itens do pedido (numeração do PDV) · marque um ou vários
            <div data-c="itensBox" style="margin-top:3px;border:1px solid #d1d5db;border-radius:8px;max-height:132px;overflow-y:auto;padding:4px 8px;resize:vertical;">${itens.length ? opcoes : `<div style="color:#6b7280;font-size:12px;padding:2px 0;">Nenhum item encontrado no pedido</div>`}</div></div>
          <div style="${dois}margin-bottom:8px;">
            ${m.campos.includes("itens") ? campo("Itens (texto no alto)", "itens", "ITENS") : campo("Item (texto no alto)", "item", "ITEM 01")}
            ${campo("Nome do item", "itemNome", "nome como no PDV")}
          </div>
          <div style="${dois}margin-bottom:8px;">
            ${campo("Área", "area", "área do pedido")}
            ${campo("Prazo do item", "prazo", "ex.: 15 dias úteis")}
          </div>
          <div style="margin-bottom:8px;">${campo("Características do produto", "carac", "Ao ar livre · Formato")}</div>
          <div style="display:grid;grid-template-columns:1fr;gap:8px;margin-bottom:8px;">
            ${m.campos.includes("fixacao") ? campo("Tipo de fixação", "fixacao", "ex.: chumbador químico", herda("fixacao")) : ""}
            ${m.campos.includes("acabamento") ? campo("Acabamento", "acabamento", "ex.: aço inox escovado", herda("acabamento")) : ""}
          </div>
          <div style="${dois}">
            ${campo("Revisão do desenho", "revisao", "ex.: 00", herda("revisao") || "00")}
            ${campo("Data do desenho", "dataDesenho", "", herda("dataDesenho") || hojeISO(), "date")}
          </div>`;
        lista.appendChild(div);
        if (itens[i]) div.querySelector(`[data-item="${itens[i].item}"]`).checked = true;   // a folha n começa com o item n do pedido
        preencher(div, i + 1);

        // escolher a imagem/PDF (ou trocar a página do PDF) abre a pré-visualização da folha para ajustar a imagem
        const arqIn = div.querySelector('[data-c="arquivo"]');
        const pagIn = div.querySelector('[data-c="pagina"]');
        const caixaAj = div.querySelector('[data-c="ajuste"]'), txtAj = div.querySelector('[data-c="ajusteTxt"]');
        const mostrarAjuste = () => {
          const varios = selecionados(div).length > 1;
          caixaAj.style.display = "flex";
          const partes = [];
          const nMov = Object.keys(div._mover || {}).length;
          partes.push(nMov ? `✓ ${nMov} informaç${nMov > 1 ? "ões" : "ão"} mudada${nMov > 1 ? "s" : ""} de lugar` : "informações no lugar padrão");
          if (div._img) partes.push(div._pos ? "✓ imagem ajustada" : "imagem encaixada na moldura");
          if (varios) partes.push(div._listaPos ? "✓ lista dos itens ajustada" : "lista dos itens no canto da moldura");
          txtAj.textContent = partes.length ? partes[0][0].toUpperCase() + partes.join(" · ").slice(1) + "." : "";
        };
        const abrirPrevia = async () => {
          const sel = selecionados(div);
          const erro = j.box.querySelector("#fp-erro");
          try {
            const folha = Object.assign(lerFolha(div), { folha: String(i + 1).padStart(2, "0") + "/" + String(lista.children.length).padStart(2, "0"), mover: div._mover || {} });
            const res = await preVisualizar(chave, m, folha, d, div._img, div._pos, sel.length > 1 ? sel : null, div._listaPos, `Pré-visualização · ${m.nome} · Folha ${String(i + 1).padStart(2, "0")}`);
            if (res) { if (res.img) div._pos = res.img; if (res.lista) div._listaPos = res.lista; if (res.mover) div._mover = res.mover; }
            mostrarAjuste();
          } catch (e) { erro.textContent = e.message || "Não consegui abrir a pré-visualização."; erro.style.display = "block"; }
        };
        div._abrirPrevia = abrirPrevia;
        div.querySelectorAll("[data-item]").forEach((cb) => cb.addEventListener("change", () => { preencher(div, i + 1); mostrarAjuste(); }));
        const carregarArquivo = async () => {
          const erro = j.box.querySelector("#fp-erro");
          erro.style.display = "none";
          div._img = ""; div._pos = null; mostrarAjuste();
          const arq = arqIn.files[0];
          if (!arq) return;
          txtAj.textContent = "Carregando o projeto…"; caixaAj.style.display = "flex";
          try { div._img = await projetoParaImagem(arq, pagIn.value); }
          catch (e) { erro.textContent = e.message || "Não consegui ler o arquivo."; erro.style.display = "block"; mostrarAjuste(); return; }
          mostrarAjuste();
          abrirPrevia();
        };
        arqIn.addEventListener("change", carregarArquivo);
        pagIn.addEventListener("change", () => { const f = arqIn.files[0]; if (f && f.type === "application/pdf") carregarArquivo(); });
        div.querySelector('[data-c="ajustar"]').onclick = abrirPrevia;
        mostrarAjuste();                                     // "Ajustar na folha" sempre disponível (mudar informações de lugar)
      }
    };
    // campos de uma folha (o que vai no cabeçalho e no carimbo, sem a imagem e o QR)
    const lerFolha = (div) => {
      const val = (c) => (div.querySelector(`[data-c="${c}"]`)?.value || "").trim();
      const rev = val("revisao");
      return {
        item: val("item"), itens: val("itens"), itemNome: val("itemNome"), area: val("area"), prazo: val("prazo"), carac: val("carac"),
        fixacao: val("fixacao"), acabamento: val("acabamento"),
        data: (dataBR(val("dataDesenho")) || d.data) + (rev ? (chave === "ver" ? "\nREV " : " · REV ") + rev : ""),   // vertical: célula estreita, revisão numa linha própria
      };
    };
    j.box.querySelector("#fp-qtd").addEventListener("input", desenharLinhas);
    desenharLinhas();

    // monta os dados de todas as folhas (imagem, posições, lista dos itens e QR)
    const montarFolhas = async () => {
      const folhas = [];
      for (const div of Array.from(lista.children)) {
        const arq = div.querySelector('[data-c="arquivo"]').files[0];
        const sel = selecionados(div);
        // QR do item: a mesma etiqueta da OS (UM2:idProposta|idGrupo|produto|pedido|cliente|área), lida pelo app de apontamento.
        // Folha com vários itens: um QR por item (cada etiqueta é de um produto só).
        const textosQr = [];
        if (sel.length && d.pedido) {
          try {
            const cods = typeof window.codigosApontamento === "function" ? window.codigosApontamento() : [];
            sel.forEach((it) => {
              const cod = cods.find((c) => c.item === it.item);
              const t = cod && typeof _textoQrDoItem === "function" ? _textoQrDoItem(cod, cods) || "" : "";
              if (t) textosQr.push({ item: it.item, t });
            });
          } catch (_) { textosQr.length = 0; }
        }
        const textoQr = sel.length === 1 && textosQr[0] ? textosQr[0].t : "";
        const qrs = [];
        if (sel.length > 1) for (const q of textosQr) qrs.push({ item: q.item, svg: await qrSvg(q.t, "L") });
        if (!div._img && arq) div._img = await projetoParaImagem(arq, div.querySelector('[data-c="pagina"]').value);
        const imagem = div._img || "";
        folhas.push(Object.assign(lerFolha(div), {
          imagem, pos: imagem ? div._pos || null : null,            // posição ajustada na pré-visualização (ou encaixa na moldura)
          lista: sel.length > 1 ? sel : null, listaPos: sel.length > 1 ? div._listaPos || null : null,
          mover: div._mover || {},                                 // informações arrastadas para outro lugar na pré-visualização
          qr: textoQr ? await qrSvg(textoQr, "L") : "",     // "L": menos módulos, quadradinhos maiores no papel
          qrs,                                              // vários itens: um QR por item
        }));
      }
      return folhas;
    };
    const nomeArquivo = () => ("Folha de projeto - " + m.nome + (d.pedido ? " - Pedido " + d.pedido : "")).replace(/[\\/:*?"<>|]+/g, "-");

    // ── Revisão: mostra todas as folhas como vão sair; dá para ajustar cada uma, voltar e editar, e só então baixar ──
    async function revisao() {
      const folhas = await montarFolhas();
      const logo = await logoDataUrl();
      const html = montarHtml(chave, folhas, logo, d, false);
      const divs = Array.from(lista.children);
      document.getElementById("popup-folha-revisao")?.remove();
      const ov = document.createElement("div");
      ov.id = "popup-folha-revisao";
      ov.style.cssText = "position:fixed;inset:0;background:rgba(17,24,39,.78);z-index:100000;display:flex;flex-direction:column;font-family:Inter,Arial,sans-serif;";
      const bt = (id, txt, cor, fundo, extra) => `<button type="button" ${id ? `id="${id}"` : ""} ${extra || ""} style="border:${fundo ? "none" : "1px solid #d1d5db"};background:${fundo || "#fff"};color:${cor};padding:9px 14px;border-radius:10px;cursor:pointer;font-weight:700;font-size:13px;white-space:nowrap;">${txt}</button>`;
      const ajustaveis = divs.map((dv, i) => i);           // toda folha pode ser ajustada (mudar informações de lugar)
      ov.innerHTML = `
        <div style="background:#fff;padding:10px 16px;display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;">
          <div style="flex:1 1 240px;min-width:0;">
            <div style="font-weight:700;font-size:15px;color:#111827;">Confira as folhas · ${esc(m.nome)} · ${folhas.length} folha${folhas.length > 1 ? "s" : ""}</div>
            <div style="font-size:12px;color:#4b5563;">Se precisar mudar algo, use “Ajustar” ou “Voltar e editar”. Nada é baixado até você escolher abaixo.</div>
          </div>
          ${ajustaveis.map((i) => bt("", "Ajustar folha " + String(i + 1).padStart(2, "0"), "#b45309", "", `data-ajustar="${i}"`)).join("")}
          ${bt("fpr-voltar", "Voltar e editar", "#111827")}
          ${bt("fpr-imprimir", "Imprimir", "#111827")}
          ${bt("fpr-png", "Baixar imagem (PNG)", "#fff", "#92400e")}
          ${bt("fpr-elem", "Baixar elementos (PNG) ▾", "#92400e")}
          ${bt("fpr-pdf", "Baixar PDF", "#fff", "#b45309")}
        </div>
        <div id="fpr-elems" style="display:none;background:#fff7ed;border-top:1px solid #fed7aa;padding:8px 16px;flex-wrap:wrap;align-items:center;gap:8px;">
          <span style="font-size:12px;color:#92400e;font-weight:600;">Cada elemento sai num PNG sem fundo${folhas.length > 1 ? " (um por folha)" : ""}:</span>
          ${ELEMENTOS.filter(([id]) => html.includes(id === "carimbo" ? "fp-logo" : id === "lista" ? "abs fp-lista\"" : `data-fpm="${id === "item" ? "itemNum" : id === "acabamento" ? "acabRot" : id}"`))
            .map(([id, rot]) => bt("", rot, "#92400e", "", `data-elem="${id}"`)).join("")}
          ${bt("", "Todos", "#fff", "#92400e", 'data-elem="todos"')}
        </div>
        <div id="fpr-msg" style="display:none;background:#fef2f2;color:#b91c1c;font-size:13px;padding:8px 16px;"></div>
        <div id="fpr-palco" style="flex:1;min-height:0;overflow:auto;padding:12px;">
          <iframe id="fpr-frame" style="display:block;margin:0 auto;border:0;background:transparent;"></iframe>
        </div>`;
      document.body.appendChild(ov);
      const fechar = () => { window.removeEventListener("resize", escalar); document.removeEventListener("keydown", tecla); ov.remove(); };
      const tecla = (e) => { if (e.key === "Escape") fechar(); };
      document.addEventListener("keydown", tecla);
      const palco = ov.querySelector("#fpr-palco"), frame = ov.querySelector("#fpr-frame"), msg = ov.querySelector("#fpr-msg");
      const larg = Math.ceil(m.W * 96 / 72) + 24;
      // a folha encolhe para caber na largura da tela (sem rolagem lateral)
      const escalar = () => {
        const doc = frame.contentDocument; if (!doc || !doc.body) return;
        const z = Math.min(1, (palco.clientWidth - 24) / larg);
        doc.body.style.zoom = z;
        frame.style.width = Math.floor(larg * z) + "px";
        frame.style.height = Math.ceil(doc.body.scrollHeight * z) + 10 + "px";
      };
      frame.onload = () => {
        const st = frame.contentDocument.createElement("style");
        st.textContent = "html,body{background:transparent!important;margin:0;overflow:hidden}.pag{margin:0 auto 14px!important}";
        frame.contentDocument.head.appendChild(st);
        escalar();
      };
      frame.style.width = larg + "px";
      frame.srcdoc = html;
      window.addEventListener("resize", escalar);

      ov.querySelector("#fpr-voltar").onclick = fechar;
      ov.querySelectorAll("[data-ajustar]").forEach((b) => (b.onclick = async () => {
        const dv = divs[+b.dataset.ajustar];
        fechar();
        await dv._abrirPrevia();
        revisao();                                           // volta para a revisão com o ajuste novo
      }));
      ov.querySelector("#fpr-imprimir").onclick = () => {
        const w = window.open("", "_blank");               // abre dentro do clique, senão o navegador bloqueia
        if (!w) { msg.textContent = "O navegador bloqueou a janela. Libere pop-ups para este site e tente de novo."; msg.style.display = "block"; return; }
        w.document.open(); w.document.write(montarHtml(chave, folhas, logo, d, true)); w.document.close();
      };
      const baixar = (saida, b) => async () => {
        const txt = b.textContent; b.disabled = true; b.textContent = "Gerando…"; msg.style.display = "none";
        try { await exportarFolhas(html, m, saida, nomeArquivo()); }
        catch (e) { msg.textContent = e.message || "Não consegui gerar o arquivo."; msg.style.display = "block"; }
        finally { b.disabled = false; b.textContent = txt; }
      };
      const bPdf = ov.querySelector("#fpr-pdf"), bPng = ov.querySelector("#fpr-png");
      bPdf.onclick = baixar("pdf", bPdf); bPng.onclick = baixar("png", bPng);
      const painelEl = ov.querySelector("#fpr-elems");
      ov.querySelector("#fpr-elem").onclick = () => { painelEl.style.display = painelEl.style.display === "none" ? "flex" : "none"; };
      painelEl.querySelectorAll("[data-elem]").forEach((b) => (b.onclick = async () => {
        const quais = b.dataset.elem === "todos" ? ELEMENTOS.map(([id]) => id) : [b.dataset.elem];
        const txt = b.textContent; b.disabled = true; b.textContent = "Gerando…"; msg.style.display = "none";
        try { await exportarElementos(html, m, quais, nomeArquivo()); }
        catch (e) { msg.textContent = e.message || "Não consegui gerar o arquivo."; msg.style.display = "block"; }
        finally { b.disabled = false; b.textContent = txt; }
      }));
    }

    j.box.querySelector("#fp-gerar").onclick = async () => {
      const erro = j.box.querySelector("#fp-erro");
      const btn = j.box.querySelector("#fp-gerar");
      erro.style.display = "none";
      // fixação/acabamento digitados longos demais para a célula: avisa antes (nada sai cortado sem você saber)
      const cortes = [];
      Array.from(lista.children).forEach((div, i) => {
        const val = (c) => (div.querySelector(`[data-c="${c}"]`)?.value || "").trim();
        const lc = camposCortados(m, { fixacao: val("fixacao"), acabamento: val("acabamento") });
        if (lc.length) cortes.push(`Folha ${String(i + 1).padStart(2, "0")}: ${lc.join(", ")}`);
      });
      if (cortes.length && !confirm("Estes textos são longos demais e vão sair cortados com “…”:\n\n" + cortes.join("\n") + "\n\nContinuar assim mesmo?")) return;
      btn.disabled = true; btn.textContent = "Montando…";
      try { await revisao(); }
      catch (e) { erro.textContent = e.message || "Não consegui montar as folhas."; erro.style.display = "block"; }
      finally { btn.disabled = false; btn.textContent = "Ver as folhas"; }
    };
  }

  window.abrirFolhaDeProjeto = abrirFolhaDeProjeto;
  window.FolhaProjeto = { MODELOS, montarHtml, ajustar, quebrar, itensDoPedido, qrSvg, prazoTexto, URL_PRODUCAO };
})();
