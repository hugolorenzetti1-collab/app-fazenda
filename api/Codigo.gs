/**
 * APP FAZENDA LORENZETTI — API do app offline (v2)
 * Recebe a fila de lançamentos do celular e grava nas planilhas de sempre.
 * Implantar como App da Web: Executar como "Eu", Acesso "Qualquer pessoa".
 *
 * Telegram: em Configurações do projeto > Propriedades do script, TELEGRAM_TOKEN = token do bot.
 * Depois rode a função configurarTelegram() uma vez (descobre o grupo e cria o aviso diário às 5h).
 */

var IDS = {
  GADO:   '1XlO1T97aOfS_U_1jnwFhsllCANSET5UEsKNH3B3DlRk', // CONTROLE GADO
  MANEJO: '1gLoFx8Jl4duhYsvGP2yAx_whhZcUGq1yU1ZMiQdLiHc', // MANEJO MS CONSULTORIA
  GIRO:   '1V8J63bAR0bXfBOMTUrVoo121t90af-uBXy-oiLwsqhU', // giro25 (trato)
  CHUVA:  '1KCXu6InozHemx6IL7Oe0xg3HqFJYJj2vqhbrQ2SYifU'  // Chuvas
};

var SAL = 'lorenzetti-app:';
var USERS = {
  hugo:    { nome: 'Hugo',    hash: 'HASH_HUGO',    admin: true },
  gustavo: { nome: 'Gustavo', hash: 'HASH_GUSTAVO', admin: false },
  rui:     { nome: 'Rui',     hash: 'HASH_RUI',     admin: false, ver: true }, // só vê, não lança
  athila:  { nome: 'Athila',  hash: 'HASH_ATHILA',  admin: false, ver: true }  // só vê, não lança
};

var TZ = 'America/Cuiaba';
var LER_TZ = TZ; // trocado para o fuso de cada planilha na leitura
var UA_KG = 450;

// Estrutura do rotacionado (igual ao app de manejo antigo)
var MODULES = [
  { n: 1,  area: 86.3,  cap: 46.97,  pastos: [['PASTO 7',5],['PASTO 8',7],['PASTO 9',6],['PASTO 10',6],['PASTO 11',9]] },
  { n: 2,  area: 37.8,  cap: 20.82,  pastos: [['PASTO 14',10],['PASTO 14 - A',9],['PASTO 14 - C',9]] },
  { n: 3,  area: 105.1, cap: 77.10,  pastos: [['PASTO 17',6],['PASTO G 17',5],['PASTO 16',7],['SAPÉ',7],['PASTO 14 - B',3]] },
  { n: 4,  area: 64.7,  cap: 54.79,  pastos: [['PASTO G 18',11],['ENLEIRADO 1',7],['ENLEIRADO 2',9]] },
  { n: 5,  area: 74.7,  cap: 95.00,  pastos: [['PASTO 18',8],['PASTO 18 - A',6],['PASTO 19',7],['PASTO 19 - A',6]] },
  { n: 6,  area: 68.2,  cap: 102.00, pastos: [['PASTO 20',8],['PASTO 20 - A',11],['PASTO 21',6],['PASTO 21 - A',3]] },
  { n: 7,  area: 78.7,  cap: 186.00, pastos: [['PALHADÃO - 1',9],['PALHADÃO - 2',10],['PALHADÃO - 4',10]] },
  { n: 8,  area: 72.0,  cap: 158.00, pastos: [['PALHADÃO - 3',9],['PALHADÃO - 5',9],['PALHADÃO - 6',10]] },
  { n: 9,  area: 83.0,  cap: 59.00,  pastos: [['PASTO 22',6],['PASTO 23',5],['PASTO 24',7],['PASTO 24 - A',5],['PASTO 27',4]] },
  { n: 10, area: 62.3,  cap: 90.00,  pastos: [['PASTO 25',6],['PASTO 25 - A',8],['PASTO 26',4],['PASTO 26 -B',10]] },
  { n: 11, area: 105.0, cap: 168.00, pastos: [['PASTO 28',8],['PASTO 29',6],['PASTO 30',6],['PASTO 31',3],['PASTO 31 - A',4]] },
  { n: 12, area: 113.0, cap: 191.00, pastos: [['PASTO 32',8],['PASTO 32 - A',9],['PASTO 33',5],['PASTO 33 - A',6]] },
  { n: 13, area: 111.8, cap: 174.00, pastos: [['PASTO 26 - A',3],['PASTO 34',8],['PASTO 35',5],['PASTO 36',6],['PASTO 36 - A',6]] },
  { n: 14, area: 115.6, cap: 337.00, pastos: [['PASTO 37',10],['PASTO 39',11],['PASTO 41',7]] },
  { n: 15, area: 37.7,  cap: 50.00,  pastos: [['PASTO 42',11],['PASTO 42 - A',17]] },
  { n: 16, area: 54.9,  cap: 89.00,  pastos: [['PASTO 45',9],['PASTO 46',13],['PASTO 47',6]] },
  { n: 17, area: 152.9, cap: 256.00, pastos: [['PASTO 48',5],['PASTO 49',5],['PASTO 50',7],['PASTO 51',4],['PASTO 52',7]] },
  { n: 18, area: 27.5,  cap: 0.00,   pastos: [['PASTO 12',12],['PASTO 12 - A',16]] }
];

// Área útil de cada pasto (planilha da MS Consultoria, via KMZ "Pastos 2026")
var AREA_UTIL = {"PASTO 12": 11.8, "PASTO 12 - A": 15.7, "PASTO 7": 16.22, "PASTO 8": 22.2, "PASTO 9": 17.3, "PASTO 10": 17.8, "PASTO 11": 29.0, "PASTO 14": 14.0, "PASTO 14 - A": 12.0, "PASTO 14 - B": 10.1, "PASTO 14 - C": 11.8, "PASTO 16": 25.2, "SAPÉ": 28.1, "PASTO 17": 21.6, "PASTO 18": 22.2, "PASTO 18 - A": 17.3, "PASTO 19": 19.0, "PASTO 19 - A": 16.1, "PASTO 20": 19.3, "PASTO 20 - A": 25.7, "PASTO 21": 15.6, "PASTO 21 - A": 7.6, "PASTO G 17": 20.3, "PASTO G 18": 26.2, "ENLEIRADO 1": 16.6, "ENLEIRADO 2": 21.9, "PASTO 22": 18.1, "PASTO 23": 15.2, "PASTO 24": 19.2, "PASTO 24 - A": 14.2, "PASTO 25": 12.6, "PASTO 25 - A": 18.9, "PASTO 26": 7.9, "PASTO 26 - A": 11.9, "PASTO 26 -B": 22.9, "PASTO 27": 12.1, "PASTO 28": 30.4, "PASTO 29": 24.0, "PASTO 30": 21.6, "PASTO 31": 11.9, "PASTO 31 - A": 16.7, "PASTO 32": 34.1, "PASTO 32 - A": 35.1, "PASTO 33": 19.1, "PASTO 33 - A": 25.2, "PASTO 34": 33.4, "PASTO 35": 19.8, "PASTO 36": 22.0, "PASTO 36 - A": 24.7, "PASTO 37": 40.2, "PASTO 39": 45.0, "PASTO 41": 30.4, "PASTO 42": 14.7, "PASTO 42 - A": 23.0, "PASTO 45": 17.3, "PASTO 46": 25.5, "PASTO 47": 12.1, "PASTO 48": 28.9, "PASTO 49": 26.8, "PASTO 50": 38.0, "PASTO 51": 23.1, "PASTO 52": 36.1, "PALHADÃO - 1": 24.1, "PALHADÃO - 2": 28.0, "PALHADÃO - 3": 23.4, "PALHADÃO - 4": 26.7, "PALHADÃO - 5": 22.3, "PALHADÃO - 6": 26.0};
// Consumo pela conta da MS: 450 kg × (1,5% ÷ FDN). Águas FDN 60% = 11,25; Seca FDN 70% = 9,64 kg MS/UA/dia
var FDN_EPOCA = { 'Águas': 0.60, 'Seca': 0.70 };
function consumo_(ep, per) { if (!FDN_EPOCA[ep]) ep = num_(per) >= 150 ? 'Seca' : 'Águas'; return UA_KG * 0.015 / FDN_EPOCA[ep]; }
var CONSUMO_UA = consumo_('Seca');
// Cadastro de pastos: aba CADASTRO_PASTOS da MANEJO MS (Módulo | Pasto | Área total | AEP % | Área efetiva).
// Se a aba existir, os módulos e as áreas vêm dela (ordem das linhas = ordem do rodízio); senão vale o que está fixo acima.
var SEM_MODULO = [], CAD_OK = false, CAD_LISTA = [];
function cadastro_() {
  if (CAD_OK) return; CAD_OK = true;
  try {
    var sh = SpreadsheetApp.openById(IDS.MANEJO).getSheetByName('CADASTRO_PASTOS');
    if (!sh || sh.getLastRow() < 2) return;
    var velho = {}, dias = {};
    MODULES.forEach(function (m) { velho[m.n] = m; m.pastos.forEach(function (p) { dias[p[0]] = p[1]; }); });
    var mods = {}, ordem = [], util = {}, sem = [], lista = [];
    sh.getRange(2, 1, sh.getLastRow() - 1, 4).getValues().forEach(function (r) {
      var nome = String(r[1]).trim(); if (!nome) return;
      lista.push({ m: parseInt(r[0], 10) > 0 ? parseInt(r[0], 10) : 0, nome: nome, area: num_(r[2]), aep: num_(r[3]) });
      util[nome] = Math.round(num_(r[2]) * num_(r[3])) / 100; // área efetiva = área total × AEP
      var n = parseInt(r[0], 10);
      if (!(n > 0)) { sem.push(nome); return; }
      if (!mods[n]) { mods[n] = []; ordem.push(n); }
      mods[n].push([nome, dias[nome] || 0]);
    });
    CAD_LISTA = lista;
    if (!ordem.length) return;
    ordem.sort(function (a, b) { return a - b; });
    MODULES = ordem.map(function (n) { return { n: n, area: 0, cap: velho[n] ? velho[n].cap : 0, pastos: mods[n] }; });
    AREA_UTIL = util; SEM_MODULO = sem;
  } catch (e) {}
}
var CICLO_DIAS = 30; // dias de ocupação = ciclo × área útil do pasto ÷ área do módulo, arredondado para cima
function modulosCalc_() {
  return MODULES.map(function (m) {
    var area = 0;
    m.pastos.forEach(function (p) { area += AREA_UTIL[p[0]] || 0; });
    return { n: m.n, area: Math.round(area * 10) / 10, cap: m.cap, pastos: m.pastos.map(function (p) {
      var a = AREA_UTIL[p[0]] || 0;
      return [p[0], area > 0 && a > 0 ? Math.round(CICLO_DIAS * a / area * 10000) / 10000 : p[1]]; // valor exato; o app mostra arredondado para cima
    }) };
  });
}

// Regras de aviso (padrão). Ficam na aba REGRAS do CONTROLE GADO e podem ser mudadas pelo app (Hugo).
var REGRAS_PADRAO = [
  ['semi_sem_trato',   'Pasto do semi sem trato (dias)', 2,  'SIM'],
  ['rot_passou',       'Rotacionado: passou do dia de retirar (dias além)', 0, 'SIM'],
  ['rot_antes',        'Rotacionado: avisar antes de retirar (dias antes)', 1, 'SIM'],
  ['rot_lotacao',      'Rotacionado: lotação acima da capacidade', 0, 'SIM'],
  ['medicao',          'Módulo sem medição de forragem (dias)', 30, 'NÃO'],
  ['sem_chuva',        'Dias sem chuva', 15, 'SIM'],
  ['bebedouro',        'Bebedouro da TIP, curral e sede sem lavar (dias)', 7, 'SIM'],
  ['bebedouro_rot',    'Bebedouro do rotacionado sem lavar (dias)', 30, 'SIM'],
  ['cocho',            'Cocho/sal sem abastecer (dias)', 7, 'SIM'],
  ['maquina',          'Máquina sem lançamento (dias)', 30, 'NÃO']
];

/* ---------------- entrada ---------------- */

function doGet() {
  return json_({ ok: true, app: 'Fazenda Lorenzetti', hora: new Date().toISOString() });
}

function doPost(e) {
  var req;
  try { req = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, erro: 'JSON inválido' }); }
  var u = auth_(req.u, req.p);
  if (!u) return json_({ ok: false, erro: 'Usuário ou PIN errado' });
  try {
    if (req.a === 'login') return json_({ ok: true, nome: u.nome, admin: u.admin, ver: u.ver });
    if (req.a === 'foto') return json_(fotoMorte_(req.url));
    if (req.a === 'pdfcompra') return json_(pdfCompra_(req.cod, u));
    cadastro_();
    if (req.a === 'dados') return json_({ ok: true, dados: dados_(u) });
    if (u.ver) return json_({ ok: false, erro: 'Usuário só de consulta: não pode lançar' });
    if (req.a === 'sync')  return json_(sync_(req.itens || [], u));
    if (req.a === 'apagar')   return json_(apagar_(req.id, u));
    if (req.a === 'corrigir') return json_(corrigir_(req.id, req.d, u));
    if (req.a === 'log')      return json_({ ok: true, log: logTudo_() });
    return json_({ ok: false, erro: 'Ação desconhecida' });
  } catch (err) {
    return json_({ ok: false, erro: String(err && err.message || err) });
  }
}

function auth_(u, p) {
  u = String(u || '').toLowerCase().trim();
  var x = USERS[u];
  if (!x) return null;
  var cache = CacheService.getScriptCache(), kf = 'falhas_' + u;
  var falhas = Number(cache.get(kf) || 0);
  if (falhas >= 10) return null; // trava 1 hora depois de 10 PINs errados
  var h = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, SAL + u + ':' + String(p || ''), Utilities.Charset.UTF_8)
    .map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
  if (h === x.hash) return { id: u, nome: x.nome, admin: !!x.admin, ver: !!x.ver };
  cache.put(kf, String(falhas + 1), 3600);
  return null;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------------- sincronização ---------------- */

var LOG_CAB = ['ID', 'Tipo', 'Usuário', 'Lançado no celular', 'Recebido', 'Dados', 'Onde gravou', 'Situação'];

function log_() {
  var sh = sheet_(IDS.GADO, 'APP_LOG', LOG_CAB);
  if (sh.getLastColumn() < LOG_CAB.length) sh.getRange(1, 1, 1, LOG_CAB.length).setValues([LOG_CAB]).setFontWeight('bold');
  return sh;
}

function sync_(itens, u) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var log = log_();
    var feitos = {};
    var n = log.getLastRow();
    if (n > 1) log.getRange(2, 1, n - 1, 1).getValues().forEach(function (r) { feitos[r[0]] = 1; });
    var ok = [], erros = [];
    itens.forEach(function (it) {
      if (!it || !it.id) return;
      if (feitos[it.id]) { ok.push(it.id); return; }
      try {
        var d = it.d || {};
        var foto = d.foto || d.pdf; delete d.foto; delete d.pdf; // foto e PDF não vão para o log
        var locs = gravar_(it.tipo, d, u, foto) || [];
        log.appendRow([it.id, it.tipo, u.nome, it.ts ? new Date(it.ts) : '', new Date(), JSON.stringify(d), JSON.stringify(locs), 'OK']);
        feitos[it.id] = 1;
        ok.push(it.id);
      } catch (err) {
        erros.push({ id: it.id, erro: String(err && err.message || err) });
      }
    });
    SpreadsheetApp.flush();
    return { ok: true, gravados: ok, erros: erros };
  } finally {
    lock.releaseLock();
  }
}

function gravar_(tipo, d, u, foto) {
  switch (tipo) {
    case 'gado':      return gado_(d, u);
    case 'transf':    return transf_(d, u);
    case 'morte':     return morte_(d, u, foto);
    case 'trato':     return trato_(d, u);
    case 'chuva':     return chuva_(d, u);
    case 'manejo':    return manejo_(d, u);
    case 'mudar':     return mudarPasto_(d, u);
    case 'lote':      return lote_(d, u);
    case 'contagem':  return contagem_(d, u);
    case 'bebedouro': return bebedouro_(d, u);
    case 'cocho':     return cocho_(d, u);
    case 'maquina':   return maquina_(d, u);
    case 'maq_nova':  return maqNova_(d, u);
    case 'regras':    return salvaRegras_(d, u);
    case 'medicao':   return medicao_(d, u);
    case 'tarefa':    return tarefa_(d, u, foto);
    case 'pasto':     return pasto_(d, u);
    case 'insumo':      return insumo_(d, u);
    case 'insumo_prod': return insumoProd_(d, u);
    case 'insumo_ent':  return insumoEnt_(d, u);
    case 'pesagem':     return pesagem_(d, u, foto);
  }
  throw new Error('Tipo desconhecido: ' + tipo);
}

// guarda onde a linha foi gravada, para poder apagar/corrigir depois
function loc_(ssId, sh, row, col, n, ignorar) {
  var snap = sh.getRange(row, col, 1, n).getDisplayValues()[0];
  return { ss: ssId, aba: sh.getName(), linha: row, col: col, n: n, ign: ignorar || [], snap: snap };
}

/* ---------------- gravações ---------------- */

// CONTROLE GADO > Lançamentos: Data | Ent M | Ent F | Saí M | Saí F | Saldo M | Saldo F | Obs | Fazenda | Código compra (J, texto: "005" ou "005/014")
var COL_COD = 10;
function linhaGado_(data, em, ef, sm, sf, obs, faz) {
  var sh = SpreadsheetApp.openById(IDS.GADO).getSheetByName('Lançamentos');
  var last = ultimaLinha_(sh, 1);
  var row = last + 1;
  sh.getRange(row, 1, 1, 5).setValues([[data, em || '', ef || '', sm || '', sf || '']]);
  sh.getRange(row, 8, 1, 2).setValues([[obs || '', faz || 'Lorenzetti']]);
  if (last >= 2) {
    var ini = Math.max(2, last - 30);
    var fs = sh.getRange(ini, 6, last - ini + 1, 1).getFormulas();
    for (var i = fs.length - 1; i >= 0; i--) {
      if (fs[i][0]) { sh.getRange(ini + i, 6, 1, 2).copyTo(sh.getRange(row, 6, 1, 2), SpreadsheetApp.CopyPasteType.PASTE_FORMULA, false); break; }
    }
    sh.getRange(last, 1, 1, COL_COD).copyTo(sh.getRange(row, 1, 1, COL_COD), SpreadsheetApp.CopyPasteType.PASTE_FORMAT, false);
  }
  sh.getRange(row, COL_COD).setNumberFormat('@').setValue(''); // lançamento novo não herda código que sobrou na linha
  SpreadsheetApp.flush();
  return loc_(IDS.GADO, sh, row, 1, COL_COD, [5, 6, 9]); // ignora saldo (muda sozinho) e código da compra (preenchido depois)
}

function gado_(d, u) {
  var m = num_(d.machos), f = num_(d.femeas);
  if (!m && !f && d.qtd) { if (d.sexo === 'F') f = num_(d.qtd); else m = num_(d.qtd); } // formato antigo
  if (!m && !f) throw new Error('Quantidade vazia');
  var obs = up_(d.obs || '') + assina_(u);
  if (d.mov === 'saida') return [linhaGado_(data_(d.data), '', '', m, f, obs, d.fazenda)];
  return [linhaGado_(data_(d.data), m, f, '', '', obs, d.fazenda)];
}

function transf_(d, u) {
  var m = num_(d.machos), f = num_(d.femeas);
  if (!m && !f && d.qtd) { if (d.sexo === 'F') f = num_(d.qtd); else m = num_(d.qtd); }
  if (!m && !f) throw new Error('Quantidade vazia');
  if (d.de === d.para) throw new Error('Origem e destino iguais');
  var dt = data_(d.data), extra = (d.obs ? ' ' + up_(d.obs) : '') + assina_(u);
  return [linhaGado_(dt, '', '', m, f, 'TRANSF. P/ ' + up_(d.para) + extra, d.de),
          linhaGado_(dt, m, f, '', '', 'TRANSF. DA ' + up_(d.de) + extra, d.para)];
}

function morte_(d, u, foto) {
  var q = num_(d.qtd) || 1;
  var m = d.sexo === 'F' ? 0 : q, f = d.sexo === 'F' ? q : 0;
  var link = foto ? salvaFoto_(foto, d) : '';
  var obs = 'MORTE' + (d.pasto ? ' PASTO ' + d.pasto : '') + (d.causa ? ' CAUSA ' + d.causa : '') +
            (d.brinco ? ' NUMERO=' + d.brinco : '') + (d.obs ? ' ' + d.obs : '');
  var locs = [linhaGado_(data_(d.data), '', '', m, f, obs.toUpperCase() + assina_(u), d.fazenda)];
  var sh = sheet_(IDS.GADO, 'MORTES', ['Data', 'Fazenda', 'Sexo', 'Cabeças', 'Brinco', 'Pasto', 'Causa', 'Obs', 'Foto', 'Usuário']);
  sh.appendRow([data_(d.data), d.fazenda || 'Lorenzetti', d.sexo === 'F' ? 'Fêmea' : 'Macho', q, d.brinco || '', d.pasto || '', d.causa || '', d.obs || '', link, u.nome]);
  locs.push(loc_(IDS.GADO, sh, sh.getLastRow(), 1, 10));
  return locs;
}

function salvaFoto_(dataUrl, d) {
  var m = /^data:(image\/\w+);base64,(.*)$/.exec(dataUrl);
  if (!m) return '';
  var pasta = pastaFotos_();
  var nome = (d.data || '') + ' morte ' + (d.brinco || '') + ' ' + (d.pasto || '') + '.jpg';
  var f = pasta.createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], nome));
  return f.getUrl();
}

// Devolve a foto de uma morte para o app mostrar na tela (só arquivos da pasta de fotos; qualquer usuário logado pode ver).
function fotoMorte_(url) {
  var m = /[-\w]{25,}/.exec(String(url || ''));
  if (!m) return { ok: false, erro: 'Foto não encontrada' };
  var f, pid = pastaFotos_().getId(), dentro = false;
  try { f = DriveApp.getFileById(m[0]); } catch (e) { return { ok: false, erro: 'Foto não encontrada' }; }
  var ps = f.getParents();
  while (ps.hasNext()) if (ps.next().getId() === pid) dentro = true;
  if (!dentro) return { ok: false, erro: 'Foto não encontrada' };
  var b = f.getBlob();
  return { ok: true, nome: f.getName(), foto: 'data:' + b.getContentType() + ';base64,' + Utilities.base64Encode(b.getBytes()) };
}

function pastaFotos_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('PASTA_FOTOS');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  var p = DriveApp.createFolder('App Fazenda - Fotos de mortes');
  props.setProperty('PASTA_FOTOS', p.getId());
  return p;
}

// giro25 > TRATOS: E Data | F Pasto | G Peso | H Tratador
function trato_(d, u) {
  var kg = num_(d.kg);
  if (!kg) throw new Error('Peso vazio');
  var sh = SpreadsheetApp.openById(IDS.GIRO).getSheetByName('TRATOS');
  var row = ultimaLinha_(sh, 5) + 1;
  sh.getRange(row, 5, 1, 4).setValues([[data_(d.data), String(d.pasto).toUpperCase(), kg, d.tratador || u.nome]]);
  if (row > 2) sh.getRange(row - 1, 5, 1, 4).copyTo(sh.getRange(row, 5, 1, 4), SpreadsheetApp.CopyPasteType.PASTE_FORMAT, false);
  return [loc_(IDS.GIRO, sh, row, 5, 4)];
}

// Chuvas > LANÇAMENTOS: Data | mm | Obs
function chuva_(d, u) {
  var sh = SpreadsheetApp.openById(IDS.CHUVA).getSheetByName('LANÇAMENTOS');
  var row = ultimaLinha_(sh, 1) + 1;
  sh.getRange(row, 1, 1, 3).setValues([[data_(d.data), num_(d.mm), (d.obs || '') + assina_(u)]]);
  if (row > 2) sh.getRange(row - 1, 1, 1, 3).copyTo(sh.getRange(row, 1, 1, 3), SpreadsheetApp.CopyPasteType.PASTE_FORMAT, false);
  return [loc_(IDS.CHUVA, sh, row, 1, 3)];
}

// Rotacionado (igual ao app antigo): salva as datas de entrada e o lote de um módulo
// MANEJO > AppDatas: Modulo | Pasto | Entrada (texto aaaa-mm-dd);  AppLotes: Modulo | Categoria | Cabecas | Peso
function manejo_(d, u) {
  var mod = String(d.modulo);
  var ss = SpreadsheetApp.openById(IDS.MANEJO);
  if (d.datas) {
    var sh = ss.getSheetByName('AppDatas');
    var vals = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 3).getDisplayValues() : [];
    var out = vals.filter(function (r) { return r[0] !== '' && String(r[0]) !== mod; });
    Object.keys(d.datas).forEach(function (p) { if (d.datas[p]) out.push([mod, p, d.datas[p]]); });
    if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 3).clearContent();
    if (out.length) sh.getRange(2, 1, out.length, 3).setNumberFormat('@').setValues(out);
  }
  if (d.lotes) {
    var sl = ss.getSheetByName('AppLotes');
    var lv = sl.getLastRow() > 1 ? sl.getRange(2, 1, sl.getLastRow() - 1, 4).getValues() : [];
    var lo = lv.filter(function (r) { return r[0] !== '' && String(r[0]) !== mod; });
    d.lotes.forEach(function (l) { if (l.categoria || num_(l.cabecas)) lo.push([mod, l.categoria || '', num_(l.cabecas), num_(l.peso)]); });
    if (sl.getLastRow() > 1) sl.getRange(2, 1, sl.getLastRow() - 1, 4).clearContent();
    if (lo.length) sl.getRange(2, 1, lo.length, 4).setValues(lo);
  }
  var h = sheet_(IDS.MANEJO, 'AppHistorico', ['Data', 'Módulo', 'Pasto', 'Obs', 'Usuário', 'Lançado em']);
  h.appendRow([new Date(), Number(mod), '', 'SALVOU MÓDULO: ' + JSON.stringify({ datas: d.datas, lotes: d.lotes }), u.nome, new Date()]);
  return [];
}

// compatibilidade com a versão 1 (fila antiga)
function mudarPasto_(d, u) {
  var datas = {}; datas[d.pasto] = isoData_(d.data);
  var atual = datasModulo_(d.modulo);
  Object.keys(atual).forEach(function (p) { if (!(p in datas)) datas[p] = atual[p]; });
  return manejo_({ modulo: d.modulo, datas: datas }, u);
}
function lote_(d, u) {
  var lotes = lotesModulo_(d.modulo);
  var i = lotes.map(function (l) { return norm_(l.categoria); }).indexOf(norm_(d.categoria));
  if (d.modo === 'remover') { if (i >= 0) lotes.splice(i, 1); }
  else if (i >= 0) { lotes[i].cabecas = num_(d.cabecas); lotes[i].peso = num_(d.peso); }
  else lotes.push({ categoria: d.categoria, cabecas: num_(d.cabecas), peso: num_(d.peso) });
  return manejo_({ modulo: d.modulo, lotes: lotes }, u);
}

// Contagem (decisão do Hugo 11/11/2026): além de registrar, troca o nº de cabeças do lote pelo contado
// (GIRO 25 no semi, AppLotes no rotacionado) e, se informado, muda o lote inteiro de pasto dentro do mesmo sistema.
function contagem_(d, u) {
  var sh = sheet_(IDS.GADO, 'CONTAGEM', ['Data', 'Fazenda', 'Local', 'Cabeças', 'Obs', 'Usuário', 'Antes', 'De', 'Para', 'Ajuste']);
  if (sh.getMaxColumns() < 10) sh.insertColumnsAfter(sh.getMaxColumns(), 10 - sh.getMaxColumns());
  if (!sh.getRange(1, 7).getValue()) sh.getRange(1, 7, 1, 4).setValues([['Antes', 'De', 'Para', 'Ajuste']]).setFontWeight('bold');
  var aj = { antes: '', de: d.de || '', para: d.para || '', txt: '' };
  try { aj = ajusteContagem_(d, u) || aj; } catch (e) { aj.txt = 'NÃO AJUSTOU: ' + (e && e.message || e); }
  sh.appendRow([data_(d.data), d.fazenda || '', d.local || '', num_(d.cabecas), d.obs || '', u.nome, aj.antes, aj.de, aj.para, aj.txt]);
  return [loc_(IDS.GADO, sh, sh.getLastRow(), 1, 10)];
}
function ajusteContagem_(d, u) {
  var local = String(d.local || ''), cab = num_(d.cabecas);
  if (/^Pasto /.test(local)) return ajusteSemi_(local.slice(6), cab, d.para, d.data);
  if (/^Módulo /.test(local)) return ajusteRot_(local.slice(7), cab, d, u);
  return null;
}
function nomePasto_(s) { return String(s === null || s === undefined ? '' : s).replace(/^pasto\s+/i, '').trim().toUpperCase(); }
// Semi: GIRO 25 (A pasto, B aparte, C bois, D peso entrada, E entrada, F origem, H GMD). O consumo do lote é somado na TRATOS pelo nome do pasto.
function ajusteSemi_(pasto, cab, para, data) {
  var P = nomePasto_(pasto), Y = nomePasto_(para);
  var ss = SpreadsheetApp.openById(IDS.GIRO), sh = ss.getSheetByName('GIRO 25');
  var n = Math.max(1, Math.min(sh.getLastRow(), 60) - 3), v = sh.getRange(4, 1, n, 8).getValues(), i = -1, j = -1;
  for (var k = 0; k < v.length; k++) { var nm = nomePasto_(v[k][0]); if (nm && nm === P && i < 0) i = k; if (Y && nm === Y && j < 0) j = k; }
  if (i < 0) throw new Error('pasto ' + P + ' não está na GIRO 25');
  var antes = num_(v[i][2]), row = i + 4;
  sh.getRange(row, 3).setValue(cab);
  var txt = 'GIRO 25: pasto ' + P + ' de ' + antes + ' para ' + cab + ' cabeças';
  if (Y && Y !== P) {
    if (j >= 0 && num_(v[j][2]) > 0) {
      var bj = num_(v[j][2]), tot = bj + cab;
      var peso = tot > 0 ? Math.round((bj * num_(v[j][3]) + cab * num_(v[i][3])) / tot * 10) / 10 : num_(v[j][3]);
      sh.getRange(j + 4, 3, 1, 2).setValues([[tot, peso]]);
      sh.getRange(row, 2, 1, 5).clearContent();
      txt += '; juntou com o lote do pasto ' + Y + ' (tinha ' + bj + ', ficou ' + tot + '; peso médio de entrada ' + peso + ' kg; vale a entrada do pasto ' + Y + ')';
    } else if (j >= 0) {
      sh.getRange(j + 4, 2, 1, 5).setValues([[v[i][1], cab, v[i][3], v[i][4], v[i][5]]]);
      if (v[i][7] !== '') sh.getRange(j + 4, 8).setValue(v[i][7]);
      sh.getRange(row, 2, 1, 5).clearContent();
      txt += '; lote mudou para o pasto ' + Y + ' (mesma entrada e peso)';
    } else {
      sh.getRange(row, 1).setValue(/^\d+$/.test(Y) ? Number(Y) : Y);
      txt += '; lote mudou para o pasto ' + Y + ' (mesma entrada e peso)';
    }
    var nt = levaTratos_(ss, P, Y, v[i][4]);
    txt += '; ' + nt + ' trato(s) levados junto';
  }
  return { antes: antes, de: 'Pasto ' + P, para: Y && Y !== P ? 'Pasto ' + Y : '', txt: txt };
}
// Os tratos do lote (pasto antigo, da entrada em diante) passam a ter o nome do pasto novo, para o consumo continuar na conta.
function levaTratos_(ss, P, Y, entrada) {
  var sh = ss.getSheetByName('TRATOS'), last = ultimaLinha_(sh, 5);
  if (last < 2) return 0;
  var tz = ss.getSpreadsheetTimeZone(), dia = function (x) { return x instanceof Date ? Utilities.formatDate(x, tz, 'yyyy-MM-dd') : ''; };
  var e0 = dia(entrada), rg = sh.getRange(2, 5, last - 1, 2), v = rg.getValues(), n = 0, col = [];
  for (var k = 0; k < v.length; k++) {
    var dk = dia(v[k][0]);
    if (nomePasto_(v[k][1]) === P && dk && (!e0 || dk >= e0)) { col.push([Y]); n++; } else col.push([v[k][1]]);
  }
  if (n) sh.getRange(2, 6, col.length, 1).setValues(col);
  return n;
}
// Rotacionado: troca as cabeças do lote do módulo (AppLotes) e, se mudou de pasto, grava a entrada no pasto novo (AppDatas).
function ajusteRot_(mod, cab, d, u) {
  mod = String(mod); cadastro_();
  var ss = SpreadsheetApp.openById(IDS.MANEJO), sl = ss.getSheetByName('AppLotes');
  var lv = sl && sl.getLastRow() > 1 ? sl.getRange(2, 1, sl.getLastRow() - 1, 4).getValues().filter(function (r) { return String(r[0]) === mod; }) : [];
  var antes = lv.reduce(function (s, r) { return s + num_(r[2]); }, 0), novos;
  var pesoDe = function (c) { var k = String(c || '').trim().toLowerCase(), p = 0; lv.forEach(function (r) { if (String(r[1]).trim().toLowerCase() === k) p = num_(r[3]); }); return p; };
  if (d.cats && d.cats.length) novos = d.cats.map(function (c) { return { categoria: c.categoria, cabecas: num_(c.cabecas), peso: pesoDe(c.categoria) }; });
  else if (lv.length === 1) novos = [{ categoria: lv[0][1], cabecas: cab, peso: num_(lv[0][3]) }];
  else if (!lv.length) novos = [{ categoria: 'Lote', cabecas: cab, peso: 0 }];
  else { var resto = cab; novos = lv.map(function (r, i) { var q = i === lv.length - 1 ? resto : Math.round(cab * num_(r[2]) / (antes || 1)); resto -= q; return { categoria: r[1], cabecas: q, peso: num_(r[3]) }; }); }
  var datas, para = d.para ? String(d.para) : '';
  if (para) {
    var m = MODULES.filter(function (x) { return String(x.n) === mod; })[0], ordem = m ? m.pastos.map(function (p) { return p[0]; }) : [], idx = ordem.indexOf(para);
    if (idx < 0) throw new Error(para + ' não é do módulo ' + mod);
    var atual = datasModulo_(mod); datas = {};
    Object.keys(atual).forEach(function (p) { var q = ordem.indexOf(p); if (q >= 0 && q < idx) datas[p] = atual[p]; }); // os pastos de trás ficam; os da frente recomeçam
    datas[para] = isoData_(d.data);
  }
  manejo_({ modulo: mod, datas: datas, lotes: novos }, u);
  return { antes: antes, de: d.de || '', para: para, txt: 'Rotacionado: módulo ' + mod + ' de ' + antes + ' para ' + cab + ' cabeças' + (para ? '; gado foi ' + (d.de ? 'do ' + d.de + ' ' : '') + 'para o ' + para : '') };
}

// Tarefas (11/11/2026): quadro A fazer / Fazendo / Feito. Aba TAREFAS do CONTROLE GADO. Hugo e Gustavo criam e mudam a etapa.
var TAR_CAB = ['ID', 'Criada em', 'Criada por', 'Serviço', 'Local', 'Prazo', 'Prioridade', 'Status', 'Atualizada em', 'Atualizada por', 'Obs', 'Concluída em', 'Foto', 'Foto feito', 'Código'];
function tarefasSh_() {
  var sh = sheet_(IDS.GADO, 'TAREFAS', TAR_CAB);
  if (sh.getMaxColumns() < 15) sh.insertColumnsAfter(sh.getMaxColumns(), 15 - sh.getMaxColumns());
  if (!sh.getRange(1, 15).getValue()) sh.getRange(1, 15).setValue('Código').setFontWeight('bold');
  if (!sh.getRange(1, 13).getValue()) sh.getRange(1, 13, 1, 2).setValues([['Foto', 'Foto feito']]).setFontWeight('bold');
  if (sh.getRange(1, 6).getNumberFormat() !== '@') { sh.getRange('A:A').setNumberFormat('@'); sh.getRange('F:F').setNumberFormat('@'); sh.getRange('B:B').setNumberFormat('dd/mm/yyyy hh:mm'); sh.getRange('I:I').setNumberFormat('dd/mm/yyyy hh:mm'); sh.getRange('L:L').setNumberFormat('dd/mm/yyyy hh:mm'); }
  return sh;
}
// Foto de tarefa: vai para a mesma pasta das fotos de morte, para o app conseguir mostrar (ação 'foto').
function salvaFotoTar_(dataUrl, nome) {
  var m = /^data:(image\/\w+);base64,(.*)$/.exec(dataUrl || '');
  if (!m) return '';
  return pastaFotos_().createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], String(nome).replace(/[\\\/:*?"<>|]/g, ' ').slice(0, 90) + '.jpg')).getUrl();
}
// Código da tarefa (FL-001, FL-002...): dado pelo servidor na ordem em que as tarefas chegam; preenche as antigas que não têm.
function codigosTar_(sh) {
  var n = sh.getLastRow(); if (n < 2) return;
  var rg = sh.getRange(2, 15, n - 1, 1), v = rg.getValues(), ids = sh.getRange(2, 1, n - 1, 1).getValues(), mx = 0, falta = false;
  v.forEach(function (r) { var m = /(\d+)\s*$/.exec(String(r[0])); if (m) mx = Math.max(mx, +m[1]); });
  v.forEach(function (r, i) { if (!String(r[0]).trim() && ids[i][0]) { mx++; r[0] = 'FL-' + (mx < 100 ? ('00' + mx).slice(-3) : mx); falta = true; } });
  if (falta) rg.setValues(v);
}
function tarefa_(d, u, foto) {
  var sh = tarefasSh_(), agora = new Date();
  if (!d.tid) throw new Error('tarefa sem identificação');
  var n = sh.getLastRow(), ids = n > 1 ? sh.getRange(2, 1, n - 1, 1).getValues().map(function (r) { return String(r[0]); }) : [], i = ids.indexOf(String(d.tid));
  if (d.acao === 'nova') {
    if (i >= 0) return [];
    if (!String(d.titulo || '').trim()) throw new Error('tarefa sem descrição');
    sh.getRange(n + 1, 1, 1, 12).setValues([[String(d.tid), agora, u.nome, String(d.titulo).trim(), d.local || '', d.prazo ? isoData_(d.prazo) : '', d.prio === 'Urgente' ? 'Urgente' : 'Normal', 'A fazer', agora, u.nome, '', '']]);
    if (foto) sh.getRange(n + 1, 13).setValue(salvaFotoTar_(foto, Utilities.formatDate(agora, TZ, 'yyyy-MM-dd') + ' tarefa ' + String(d.titulo).trim()));
    codigosTar_(sh);
    if (d.prio === 'Urgente') { // urgente avisa no Telegram na hora em que chega (pedido do Hugo 12/11/2026)
      try { telegram_('❗ Tarefa urgente ' + sh.getRange(n + 1, 15).getValue() + '\n' + String(d.titulo).trim() + (d.local ? '\nLocal: ' + d.local : '') + (d.prazo ? '\nPrazo: ' + br_(isoData_(d.prazo)) : '') + '\nPassada por ' + u.nome); } catch (e) {}
    }
    return [];
  }
  if (i < 0) throw new Error('tarefa não encontrada');
  var row = i + 2;
  if (d.acao === 'excluir') { sh.getRange(row, 8, 1, 3).setValues([['Excluída', agora, u.nome]]); return []; }
  if (d.acao === 'status') {
    if (['A fazer', 'Fazendo', 'Feito'].indexOf(d.status) < 0) throw new Error('etapa inválida');
    sh.getRange(row, 8, 1, 3).setValues([[d.status, agora, u.nome]]);
    if (d.obs !== undefined && d.obs !== null) sh.getRange(row, 11).setValue(String(d.obs));
    sh.getRange(row, 12).setValue(d.status === 'Feito' ? agora : '');
    if (foto && d.status === 'Feito') sh.getRange(row, 14).setValue(salvaFotoTar_(foto, Utilities.formatDate(agora, TZ, 'yyyy-MM-dd') + ' tarefa feita ' + String(d.titulo || d.tid)));
    return [];
  }
  throw new Error('ação de tarefa desconhecida');
}
function lerTarefas_(ss) {
  var sh = ss.getSheetByName('TAREFAS');
  if (!sh || sh.getLastRow() < 2) return [];
  var dh = function (x) { return x instanceof Date ? Utilities.formatDate(x, TZ, "yyyy-MM-dd'T'HH:mm") : ''; };
  if (sh.getMaxColumns() >= 15 && sh.getRange(2, 15, sh.getLastRow() - 1, 1).getValues().some(function (r) { return !String(r[0]).trim(); })) codigosTar_(sh);
  var v = sh.getRange(2, 1, sh.getLastRow() - 1, Math.min(15, sh.getMaxColumns())).getValues(), dv = sh.getRange(2, 6, sh.getLastRow() - 1, 1).getDisplayValues();
  var corte = Utilities.formatDate(new Date(Date.now() - 30 * 864e5), TZ, 'yyyy-MM-dd'), out = [];
  v.forEach(function (r, k) {
    if (!r[0] || !r[3] || r[7] === 'Excluída') return;
    var feita = dh(r[11]);
    if (r[7] === 'Feito' && feita && feita.slice(0, 10) < corte) return;
    var pz = String(dv[k][0] || '').trim(), m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(pz); if (m) pz = m[3] + '-' + m[2] + '-' + m[1];
    out.push({ id: String(r[0]), criada: dh(r[1]), por: String(r[2]), titulo: String(r[3]), local: String(r[4]), prazo: /^\d{4}-\d{2}-\d{2}$/.test(pz) ? pz : '', prio: String(r[6] || 'Normal'), status: ['A fazer', 'Fazendo', 'Feito'].indexOf(r[7]) < 0 ? 'A fazer' : r[7], atu: dh(r[8]), atuPor: String(r[9]), obs: String(r[10]), feita: feita, foto: String(r[12] || ''), fotoFeito: String(r[13] || ''), cod: String(r[14] || '') });
  });
  return out;
}
function tarefasTexto_(T, hoje) {
  var ab = (T || []).filter(function (t) { return t.status !== 'Feito'; });
  if (!ab.length) return '';
  var nf = ab.filter(function (t) { return t.status === 'Fazendo'; }).length;
  var atr = ab.filter(function (t) { return t.prazo && t.prazo < hoje; }), hj = ab.filter(function (t) { return t.prazo === hoje; }), urg = ab.filter(function (t) { return t.prio === 'Urgente' && !(t.prazo && t.prazo <= hoje); });
  var l = ['📋 Tarefas: ' + (ab.length - nf) + ' a fazer, ' + nf + ' fazendo'];
  var c = function (t) { return t.cod ? t.cod + ' ' : ''; };
  atr.forEach(function (t) { l.push('⏰ Atrasada: ' + c(t) + t.titulo + (t.local ? ' (' + t.local + ')' : '') + ' — prazo ' + br_(t.prazo)); });
  hj.forEach(function (t) { l.push('📌 Vence hoje: ' + c(t) + t.titulo + (t.local ? ' (' + t.local + ')' : '')); });
  urg.forEach(function (t) { l.push('❗ Urgente: ' + c(t) + t.titulo + (t.local ? ' (' + t.local + ')' : '') + (t.prazo ? ' — prazo ' + br_(t.prazo) : '')); });
  return l.join('\n');
}
// Cadastro de pastos pelo app (aba Pastos do Rotacionado, pedido do Hugo 17/11/2026): cria pasto novo ou muda área, AEP,
// módulo e posição no rodízio. Grava na aba CADASTRO_PASTOS (a ordem das linhas dentro do módulo é a ordem do rodízio).
function pasto_(d, u) {
  if (!u.admin) throw new Error('Só o Hugo muda o cadastro de pastos');
  var nome = String(d.nome || '').replace(/\s+/g, ' ').trim().toUpperCase();
  if (!nome) throw new Error('pasto sem nome');
  var area = num_(d.area), aep = num_(d.aep), mod = parseInt(d.modulo, 10);
  if (!(area > 0)) throw new Error('área total inválida');
  if (!(aep >= 0 && aep <= 100)) throw new Error('AEP deve ficar entre 0 e 100');
  if (!(mod > 0)) mod = 0;
  var sh = SpreadsheetApp.openById(IDS.MANEJO).getSheetByName('CADASTRO_PASTOS');
  if (!sh) throw new Error('aba CADASTRO_PASTOS não encontrada');
  var n0 = Math.max(0, sh.getLastRow() - 1);
  var v = n0 ? sh.getRange(2, 1, n0, 4).getValues().filter(function (r) { return String(r[1]).trim(); }) : [];
  var chave = function (s) { return String(s).replace(/\s+/g, ' ').trim().toUpperCase(); }, i = -1;
  v.forEach(function (r, k) { if (i < 0 && chave(r[1]) === nome) i = k; });
  if (d.novo && i >= 0) throw new Error('já existe o pasto ' + nome);
  if (!d.novo && i < 0) throw new Error('pasto ' + nome + ' não está no cadastro');
  var antes = i >= 0 ? v[i] : null, nomeGravar = antes ? String(antes[1]).trim() : nome;
  if (i >= 0) v.splice(i, 1);
  var pos = v.length;
  if (mod) {
    var idxs = []; v.forEach(function (r, k) { if (parseInt(r[0], 10) === mod) idxs.push(k); });
    var p = parseInt(d.pos, 10);
    if (idxs.length) pos = (p >= 1 && p <= idxs.length) ? idxs[p - 1] : idxs[idxs.length - 1] + 1;
    else { pos = 0; v.forEach(function (r, k) { var m = parseInt(r[0], 10); if (m > 0 && m < mod) pos = k + 1; }); }
  }
  v.splice(pos, 0, [mod || '', nomeGravar, area, aep]);
  sh.getRange(2, 1, v.length, 4).setValues(v);
  if (n0 > v.length) sh.getRange(v.length + 2, 1, n0 - v.length, 5).clearContent();
  var f = sh.getRange(2, 5, v.length, 1).getFormulas();
  f.forEach(function (r, k) { if (!r[0]) sh.getRange(k + 2, 5).setFormula('=ROUND(C' + (k + 2) + '*D' + (k + 2) + ')/100'); });
  CAD_OK = false;
  var h = sheet_(IDS.MANEJO, 'AppHistorico', ['Data', 'Módulo', 'Pasto', 'Obs', 'Usuário', 'Lançado em']);
  h.appendRow([new Date(), mod || '', nomeGravar, (d.novo ? 'PASTO NOVO: ' : 'CADASTRO DE PASTO: ') + JSON.stringify({ area: area, aep: aep, modulo: mod, pos: d.pos || '', antes: antes }), u.nome, new Date()]);
  return [];
}
function bebedouro_(d, u) {
  var sh = sheet_(IDS.GADO, 'BEBEDOUROS', ['Data', 'Local', 'Obs', 'Usuário']);
  sh.appendRow([data_(d.data), d.local || '', d.obs || '', u.nome]);
  return [loc_(IDS.GADO, sh, sh.getLastRow(), 1, 4)];
}

/* ---------------- Defensivos e adubos (v2.31, 24/11/2026) ---------------- */
// MANEJO > DEFENSIVOS / ADUBOS: uma linha por produto aplicado. PRODUTOS_INSUMOS: cadastro. ESTOQUE_INSUMOS: entradas.
// Saldo do estoque = entradas - total aplicado (na unidade do estoque: L, kg ou t).
// v2.35: linhas com Origem HISTÓRICO (importadas das planilhas antigas) ficam de fora do saldo; o SALDO INICIAL entra.
var INS_ABA = { def: 'DEFENSIVOS', adu: 'ADUBOS' };
var INS_NOME = { def: 'Defensivo', adu: 'Adubo' };
var INS_FAT = { 'L/ha': 1, 'mL/ha': 0.001, 'kg/ha': 1, 'g/ha': 0.001, 't/ha': 1 };
function insUnEst_(un) { return /L\/ha$/.test(String(un)) ? 'L' : String(un) === 't/ha' ? 't' : 'kg'; }
var INS_CAB = ['Data', 'Pasto', 'Módulo', 'Área (ha)', 'Produto', 'Dose/ha', 'Unidade', 'Total', 'Un. total', 'Alvo', 'Obs', 'Usuário', 'Tipo de área', 'Aplicou', 'Origem'];
var INS_ENT_CAB = ['Data', 'Tipo', 'Produto', 'Quantidade', 'Unidade', 'Obs', 'Usuário', 'Movimento', 'NF', 'Valor (R$)', 'Empresa', 'Frete (R$)', 'Origem'];
function insHist_(v) { return /^HIST/i.test(String(v || '')); }
function insClasse_(v) { return /^adu/i.test(String(v)) ? 'adu' : 'def'; }
function insumo_(d, u) {
  var aba = INS_ABA[d.classe]; if (!aba) throw new Error('Tipo de insumo desconhecido');
  var prods = (d.prods || []).filter(function (p) { return p && p.produto && num_(p.dose) > 0; });
  if (!d.pasto) throw new Error('Informe o pasto');
  if (!prods.length) throw new Error('Informe o produto e a dose');
  var area = num_(d.area); if (!(area > 0)) throw new Error('Informe a área aplicada');
  var sh = sheet_(IDS.MANEJO, aba, INS_CAB), locs = [];
  prods.forEach(function (p) {
    var fat = INS_FAT[p.un] || 1;
    sh.appendRow([data_(d.data), d.pasto, d.modulo || '', area, p.produto, num_(p.dose), p.un || '', Math.round(num_(p.dose) * area * fat * 1000) / 1000, insUnEst_(p.un), d.alvo || '', d.obs || '', u.nome, d.tipoA || 'Total', d.aplic || u.nome, 'APP']);
    locs.push(loc_(IDS.MANEJO, sh, sh.getLastRow(), 1, 15));
  });
  return locs;
}
function insumoProd_(d, u) {
  if (!u.admin) throw new Error('Só o Hugo muda o cadastro de produtos');
  var nome = String(d.nome || '').trim(); if (!nome || !INS_ABA[d.classe]) throw new Error('Informe o produto');
  var sh = sheet_(IDS.MANEJO, 'PRODUTOS_INSUMOS', ['Tipo', 'Produto', 'Unidade da dose', 'Ativo']);
  var vals = sh.getDataRange().getValues();
  for (var i = 1; i < vals.length; i++) if (insClasse_(vals[i][0]) === d.classe && norm_(vals[i][1]) === norm_(nome)) {
    sh.getRange(i + 1, 3, 1, 2).setValues([[d.un || vals[i][2], d.ativo === false ? 'NÃO' : 'SIM']]);
    return [];
  }
  sh.appendRow([INS_NOME[d.classe], nome, d.un || '', 'SIM']);
  return [];
}
function insumoEnt_(d, u) {
  if (!u.admin) throw new Error('Só o Hugo lança compra no estoque');
  var q = num_(d.qtd); if (!d.produto || !q || !INS_ABA[d.classe]) throw new Error('Informe o produto e a quantidade');
  var mov = d.mov === 'ACERTO' ? 'ACERTO' : 'COMPRA';
  var sh = sheet_(IDS.MANEJO, 'ESTOQUE_INSUMOS', INS_ENT_CAB);
  sh.appendRow([data_(d.data), INS_NOME[d.classe], d.produto, q, d.un || '', d.obs || '', u.nome, mov, mov === 'COMPRA' ? String(d.nf || '') : '', mov === 'COMPRA' && num_(d.valor) ? num_(d.valor) : '', mov === 'COMPRA' ? d.empresa || '' : '', mov === 'COMPRA' && num_(d.frete) ? num_(d.frete) : '', 'APP']);
  return [loc_(IDS.MANEJO, sh, sh.getLastRow(), 1, 13)];
}
function lerInsumos_(mj) {
  var o = { prod: [], def: [], adu: [], ent: [] }, saldo = {};
  var k = function (c, n) { return c + '|' + norm_(n); };
  var se = mj.getSheetByName('ESTOQUE_INSUMOS');
  if (se && se.getLastRow() > 1) {
    var ne = Math.min(13, se.getLastColumn());
    se.getRange(2, 1, se.getLastRow() - 1, ne).getValues().forEach(function (r) { if (r[2] && !insHist_(r[12])) saldo[k(insClasse_(r[1]), r[2])] = (saldo[k(insClasse_(r[1]), r[2])] || 0) + num_(r[3]); });
    o.ent = ultimas_(se, ne, 120).map(function (r) { return { data: iso_(r[0]), classe: insClasse_(r[1]), produto: String(r[2]), qtd: num_(r[3]), un: String(r[4] || ''), obs: String(r[5] || ''), user: String(r[6] || ''), mov: String(r[7] || 'COMPRA'), nf: String(r[8] || ''), valor: num_(r[9]), empresa: String(r[10] || ''), frete: num_(r[11]), hist: insHist_(r[12]) }; });
  }
  ['def', 'adu'].forEach(function (c) {
    var sh = mj.getSheetByName(INS_ABA[c]);
    if (!sh || sh.getLastRow() < 2) return;
    var na = Math.min(15, sh.getLastColumn());
    sh.getRange(2, 1, sh.getLastRow() - 1, na).getValues().forEach(function (r) { if (r[4] && !insHist_(r[14])) saldo[k(c, r[4])] = (saldo[k(c, r[4])] || 0) - num_(r[7]); });
    o[c] = ultimas_(sh, na, 1500).map(function (r) {
      return { data: iso_(r[0]), pasto: String(r[1]), modulo: String(r[2]), area: num_(r[3]), produto: String(r[4]), dose: num_(r[5]), un: String(r[6]), total: num_(r[7]), unT: String(r[8] || ''), alvo: String(r[9] || ''), obs: String(r[10] || ''), user: String(r[11] || ''), tipoA: String(r[12] || ''), aplic: String(r[13] || ''), hist: insHist_(r[14]) };
    });
  });
  var sp = mj.getSheetByName('PRODUTOS_INSUMOS');
  if (sp && sp.getLastRow() > 1) sp.getRange(2, 1, sp.getLastRow() - 1, 4).getValues().forEach(function (r) {
    if (!r[1]) return;
    var c = insClasse_(r[0]);
    o.prod.push({ classe: c, nome: String(r[1]), un: String(r[2] || ''), ativo: String(r[3]).toUpperCase() !== 'NÃO', saldo: Math.round((saldo[k(c, r[1])] || 0) * 1000) / 1000 });
  });
  return o;
}

function cocho_(d, u) {
  var sh = sheet_(IDS.MANEJO, 'COCHO_SAL', ['Data', 'Módulo', 'Pasto', 'Produto', 'Sacos', 'Kg', 'Obs', 'Usuário']);
  sh.appendRow([data_(d.data), Number(d.modulo) || d.modulo, d.pasto || '', d.produto || '', num_(d.sacos), num_(d.kg), d.obs || '', u.nome]);
  return [loc_(IDS.MANEJO, sh, sh.getLastRow(), 1, 8)];
}

function maquina_(d, u) {
  var sh = sheet_(IDS.GADO, 'MAQ_HISTORICO', ['Data', 'Máquina', 'Tipo', 'Horímetro/Km', 'Litros', 'Descrição', 'Usuário']);
  sh.appendRow([data_(d.data), d.maquina || '', d.tipo || '', num_(d.horimetro), num_(d.litros), d.desc || '', u.nome]);
  return [loc_(IDS.GADO, sh, sh.getLastRow(), 1, 7)];
}

function maqNova_(d, u) {
  var sh = sheet_(IDS.GADO, 'MAQUINAS', ['Máquina', 'Tipo', 'Obs', 'Ativa']);
  var vals = sh.getDataRange().getValues();
  for (var i = 1; i < vals.length; i++) if (norm_(vals[i][0]) === norm_(d.nome)) return [];
  sh.appendRow([d.nome, d.tipo || '', d.obs || '', 'SIM']);
  return [];
}

function salvaRegras_(d, u) {
  if (!u.admin) throw new Error('Só o Hugo muda as regras');
  var sh = regrasSheet_();
  var vals = sh.getRange(2, 1, sh.getLastRow() - 1, 4).getValues();
  vals.forEach(function (r, i) {
    var x = (d.regras || {})[r[0]];
    if (x) sh.getRange(i + 2, 3, 1, 2).setValues([[num_(x.limite), x.ativa ? 'SIM' : 'NÃO']]);
  });
  return [];
}

// Medição de forragem: MANEJO > MEDICOES
var MED_CAB = ['Data', 'Módulo', 'Pasto', 'Área útil (ha)', 'Altura (cm)', 'Densidade (kg MS/ha/cm)', 'Aproveitamento (%)', 'Época', 'Período (dias)',
               'Massa (kg MS/ha)', 'Forragem aproveitável (kg MS)', 'Capacidade (UA)', 'Lotação (UA/ha)', 'Obs', 'Usuário'];
function calcForragem_(d) {
  var area = num_(d.area), alt = num_(d.altura), dens = num_(d.densidade), apr = num_(d.aprov), per = num_(d.periodo);
  var massa = alt * dens, aprov = massa * area * apr / 100;
  var cap = per > 0 ? aprov / (consumo_(d.epoca, per) * per) : 0;
  return { massa: massa, aprov: aprov, cap: cap, uaha: area > 0 ? cap / area : 0 };
}
function medicao_(d, u) {
  if (!num_(d.altura)) throw new Error('Altura vazia');
  var c = calcForragem_(d);
  var sh = sheet_(IDS.MANEJO, 'MEDICOES', MED_CAB);
  sh.appendRow([data_(d.data), Number(d.modulo), d.pasto, num_(d.area), num_(d.altura), num_(d.densidade), num_(d.aprov), d.epoca || '', num_(d.periodo),
                Math.round(c.massa), Math.round(c.aprov), Math.round(c.cap * 10) / 10, Math.round(c.uaha * 100) / 100, d.obs || '', u.nome]);
  return [loc_(IDS.MANEJO, sh, sh.getLastRow(), 1, MED_CAB.length)];
}
function lerMedicoes_(ss) {
  var sh = ss.getSheetByName('MEDICOES'), ult = {}, hist = [];
  if (!sh || sh.getLastRow() < 2) return { ult: ult, hist: hist };
  valsData_(sh.getRange(2, 1, sh.getLastRow() - 1, 15), 0).forEach(function (r) {
    if (!isIso_(r[0]) || !r[2]) return;
    var m = { data: r[0], modulo: String(r[1]), pasto: String(r[2]), area: num_(r[3]), altura: num_(r[4]), densidade: num_(r[5]), aprov: num_(r[6]),
              epoca: String(r[7]), periodo: num_(r[8]), massa: num_(r[9]), aprovKg: num_(r[10]), cap: num_(r[11]), uaha: num_(r[12]), user: String(r[14]) };
    hist.push(m);
    var k = m.modulo + '||' + m.pasto;
    if (!ult[k] || ult[k].data <= m.data) ult[k] = m;
  });
  return { ult: ult, hist: hist.slice(-80).reverse() };
}
// capacidade do módulo pela última medição de cada pasto (soma dos pastos medidos)
function capMedida_(mod, med) {
  var cap = 0, n = 0, data = '';
  mod.pastos.forEach(function (p) { var m = med.ult[mod.n + '||' + p[0]]; if (m) { cap += m.cap; n++; if (m.data > data) data = m.data; } });
  return n ? { cap: cap, n: n, data: data } : null;
}

/* ---------------- apagar / corrigir ---------------- */

function acharLog_(id) {
  var log = log_();
  var n = log.getLastRow();
  if (n < 2) return null;
  var ids = log.getRange(2, 1, n - 1, 1).getValues();
  for (var i = ids.length - 1; i >= 0; i--) if (ids[i][0] === id) {
    var r = log.getRange(i + 2, 1, 1, 8).getValues()[0];
    return { log: log, linha: i + 2, tipo: r[1], user: r[2], d: JSON.parse(r[5] || '{}'), locs: JSON.parse(r[6] || '[]'), sit: r[7] };
  }
  return null;
}

function apagar_(id, u) {
  var lock = LockService.getScriptLock(); lock.waitLock(30000);
  try {
    var x = acharLog_(id);
    if (!x) throw new Error('Lançamento não encontrado');
    if (!u.admin && x.user !== u.nome) throw new Error('Só dá para apagar os seus lançamentos');
    if (x.sit !== 'OK') throw new Error('Esse lançamento já foi ' + String(x.sit).toLowerCase());
    if (!x.locs.length) throw new Error('Esse tipo não dá para apagar pelo app (mude direto na tela)');
    limparLocs_(x.locs);
    x.log.getRange(x.linha, 8).setValue('APAGADO por ' + u.nome + ' em ' + Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm'));
    return { ok: true };
  } finally { lock.releaseLock(); }
}

function corrigir_(id, novo, u) {
  var lock = LockService.getScriptLock(); lock.waitLock(30000);
  try {
    var x = acharLog_(id);
    if (!x) throw new Error('Lançamento não encontrado');
    if (!u.admin && x.user !== u.nome) throw new Error('Só dá para corrigir os seus lançamentos');
    if (x.sit !== 'OK') throw new Error('Esse lançamento já foi ' + String(x.sit).toLowerCase());
    if (!x.locs.length) throw new Error('Esse tipo não dá para corrigir pelo app');
    if (x.tipo === 'pesagem') throw new Error('Pesagem não dá para corrigir pelo app: apague e salve de novo, ou corrija na planilha');
    var cods = x.locs.map(lerCodLoc_); // a linha corrigida continua com o código da compra
    limparLocs_(x.locs);
    var d = novo || x.d;
    var locs = gravar_(x.tipo, d, u, null) || [];
    locs.forEach(function (l, i) {
      if (!cods[i] || !ehLanc_(l)) return;
      SpreadsheetApp.openById(l.ss).getSheetByName(l.aba).getRange(l.linha, COL_COD).setNumberFormat('@').setValue(cods[i]);
      l.snap[COL_COD - 1] = cods[i];
    });
    var novoId = id + '-c' + Date.now().toString(36);
    x.log.getRange(x.linha, 8).setValue('CORRIGIDO por ' + u.nome + ' → ' + novoId);
    x.log.appendRow([novoId, x.tipo, u.nome, '', new Date(), JSON.stringify(d), JSON.stringify(locs), 'OK']);
    return { ok: true, id: novoId };
  } finally { lock.releaseLock(); }
}

function ehLanc_(l) { return l.ss === IDS.GADO && l.aba === 'Lançamentos'; }
function lerCodLoc_(l) { return ehLanc_(l) ? codLanc_(SpreadsheetApp.openById(l.ss).getSheetByName(l.aba).getRange(l.linha, COL_COD).getValue()) : ''; }

function limparLocs_(locs) {
  // confere antes se as linhas ainda são as mesmas
  locs.forEach(function (l) {
    var sh = SpreadsheetApp.openById(l.ss).getSheetByName(l.aba);
    var atual = sh.getRange(l.linha, l.col, 1, l.n).getDisplayValues()[0];
    for (var i = 0; i < l.n; i++) {
      if (l.ign.indexOf(i) >= 0) continue;
      if (String(atual[i]) !== String(l.snap[i])) throw new Error('A linha ' + l.linha + ' da aba ' + l.aba + ' mudou na planilha. Corrija direto na planilha.');
    }
  });
  locs.forEach(function (l) {
    SpreadsheetApp.openById(l.ss).getSheetByName(l.aba).getRange(l.linha, l.col, 1, ehLanc_(l) ? Math.max(l.n, COL_COD) : l.n).clearContent(); // nos lançamentos antigos (n = 9) limpa também o código
  });
}

/* ---------------- leitura para o app ---------------- */

function dados_(u) {
  cadastro_();
  var hoje = new Date();
  var out = { gerado: hoje.toISOString(), hoje: Utilities.formatDate(hoje, TZ, 'yyyy-MM-dd') };

  // Gado: todos os lançamentos (o app calcula saldo, mês a mês, gráfico)
  var gl = SpreadsheetApp.openById(IDS.GADO);
  LER_TZ = gl.getSpreadsheetTimeZone();
  var lan = valsData_(gl.getSheetByName('Lançamentos').getDataRange(), 0);
  var rows = [];
  for (var i = 1; i < lan.length; i++) {
    var r = lan[i];
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(r[0]))) continue;
    rows.push([r[0], num_(r[1]), num_(r[2]), num_(r[3]), num_(r[4]), String(r[7] || ''), String(r[8] || 'Lorenzetti'), codLanc_(r[9])]);
  }
  out.gado = { lanc: rows };
  if (podeCompras_(u)) { try { out.compras = lerCompras_(gl); } catch (e) { out.compras = []; } }
  try { out.ultCompra = ultCompra_(gl); } catch (e) { out.ultCompra = 0; } // para a pesagem sugerir o próximo código (todos os usuários)

  // Semi-confinamento (giro25)
  var giro = SpreadsheetApp.openById(IDS.GIRO);
  LER_TZ = giro.getSpreadsheetTimeZone();
  var gv = giro.getSheetByName('GIRO 25').getRange('A3:N60').getDisplayValues();
  var cab = gv[0], tab = [], semi = [];
  for (var g = 1; g < gv.length; g++) {
    if (!gv[g][0]) continue;
    tab.push(gv[g]);
    semi.push({ pasto: String(gv[g][0]).toUpperCase(), bois: num_(gv[g][2]), peso: num_(gv[g][3]), entrada: isoBr_(gv[g][4]) });
  }
  var painel = giro.getSheetByName('PAINEL').getRange('B4:G26').getDisplayValues();
  var tr = giro.getSheetByName('TRATOS');
  var tn = ultimaLinha_(tr, 5);
  var tv = tn > 1 ? valsData_(tr.getRange(2, 5, tn - 1, 4), 0) : [];
  var ultTrato = {}, recentes = [];
  tv.forEach(function (r) {
    if (!isIso_(r[0]) || !r[1]) return;
    var p = String(r[1]).toUpperCase().trim(), dt = r[0];
    if (!ultTrato[p] || ultTrato[p].data < dt) ultTrato[p] = { data: dt, kg: num_(r[2]) };
  });
  tv.slice(-600).forEach(function (r) { if (isIso_(r[0])) recentes.push({ data: r[0], pasto: String(r[1]), kg: num_(r[2]), quem: String(r[3] || '') }); });
  var lista = tr.getRange('J2:J60').getValues().map(function (r) { return String(r[0]).toUpperCase().trim(); }).filter(String);
  var noRot = {}; MODULES.forEach(function (m) { m.pastos.forEach(function (p) { noRot[String(p[0]).replace(/^PASTO\s+/, '').toUpperCase()] = 1; }); });
  lista = lista.filter(function (p) { return !noRot[p]; }); // pasto que está num módulo do rotacionado sai da lista de trato
  semi.forEach(function (s) { if (s.bois && lista.indexOf(s.pasto) < 0) lista.push(s.pasto); });
  out.semi = { cab: cab, tabela: tab, pastos: semi, painel: painel, ultTrato: ultTrato, recentes: recentes.reverse(), lista: ordenaPastos_(lista) };

  // Rotacionado
  var mj = SpreadsheetApp.openById(IDS.MANEJO);
  LER_TZ = mj.getSpreadsheetTimeZone();
  out.rot = { modulos: modulosCalc_(), uaKg: UA_KG, consumo: CONSUMO_UA, consumoEp: { 'Águas': consumo_('Águas'), 'Seca': consumo_('Seca') }, areaUtil: AREA_UTIL, semModulo: SEM_MODULO, cad: CAD_LISTA, datas: lerDatas_(mj), lotes: lerLotes_(mj), med: lerMedicoes_(mj) };
  out.insumos = lerInsumos_(mj);
  var cs = mj.getSheetByName('COCHO_SAL');
  var ultCocho = {}, cochoHist = [];
  if (cs && cs.getLastRow() > 1) valsData_(cs.getRange(2, 1, cs.getLastRow() - 1, 6), 0).forEach(function (r) {
    if (!isIso_(r[0])) return;
    var k = String(r[1]); var dt = r[0];
    cochoHist.push({ data: dt, modulo: k, pasto: String(r[2]), produto: String(r[3]), sacos: num_(r[4]), kg: num_(r[5]) });
    if (!ultCocho[k] || ultCocho[k].data < dt) ultCocho[k] = { data: dt, produto: String(r[3]), sacos: num_(r[4]), kg: num_(r[5]) };
  });
  out.ultCocho = ultCocho;
  out.cochoHist = cochoHist.slice(-40).reverse();

  // Chuva
  var chs = SpreadsheetApp.openById(IDS.CHUVA);
  LER_TZ = chs.getSpreadsheetTimeZone();
  var ch = chs.getSheetByName('LANÇAMENTOS');
  var cn = ultimaLinha_(ch, 1);
  var cv = cn > 1 ? valsData_(ch.getRange(2, 1, cn - 1, 2), 0) : [];
  out.chuva = cv.filter(function (r) { return isIso_(r[0]); }).map(function (r) { return [r[0], num_(r[1])]; })
    .sort(function (p, q) { return p[0] < q[0] ? -1 : 1; });

  // Bebedouros, contagens, máquinas, regras, meus lançamentos
  LER_TZ = gl.getSpreadsheetTimeZone();
  out.bebedouros = ultimoPor_(gl.getSheetByName('BEBEDOUROS'), 1, 0, 4);
  out.bebHist = ultimas_(gl.getSheetByName('BEBEDOUROS'), 4, 30).map(function (r) { return { data: iso_(r[0]), local: String(r[1]), user: String(r[3]) }; });
  var shc = gl.getSheetByName('CONTAGEM');
  out.contagens = ultimas_(shc, shc ? Math.min(10, shc.getMaxColumns()) : 6, 20).map(function (r) { return { data: iso_(r[0]), faz: r[1], local: r[2], cab: num_(r[3]), obs: r[4], user: r[5], antes: r[6] === undefined ? '' : r[6], de: r[7] || '', para: r[8] || '', aj: r[9] || '' }; });
  var mq = gl.getSheetByName('MAQUINAS');
  out.maquinas = mq && mq.getLastRow() > 1 ? mq.getRange(2, 1, mq.getLastRow() - 1, 4).getValues()
    .filter(function (r) { return r[0] && String(r[3]).toUpperCase() !== 'NÃO'; }).map(function (r) { return { nome: String(r[0]), tipo: String(r[1]) }; }) : [];
  out.maqHist = ultimas_(gl.getSheetByName('MAQ_HISTORICO'), 7, 400).map(function (r) {
    return { data: iso_(r[0]), maquina: String(r[1]), tipo: String(r[2]), horimetro: num_(r[3]), litros: num_(r[4]), desc: String(r[5]), user: String(r[6]) };
  });
  out.mortes = ultimas_(gl.getSheetByName('MORTES'), 10, 20).map(function (r) { return { data: iso_(r[0]), faz: r[1], sexo: r[2], cab: num_(r[3]), brinco: r[4], pasto: r[5], causa: r[6], foto: r[8] }; });
  out.tarefas = lerTarefas_(gl);
  out.regras = lerRegras_();
  out.avisos = avisos_(out);
  out.meus = meus_(u);
  return out;
}

function lerDatas_(ss) {
  var sh = ss.getSheetByName('AppDatas'), o = {};
  if (!sh || sh.getLastRow() < 2) return o;
  sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues().forEach(function (r) {
    if (r[0] === '' || r[1] === '' || r[2] === '') return;
    o[String(r[0]) + '||' + String(r[1])] = r[2] instanceof Date ? iso_(r[2]) : String(r[2]).slice(0, 10);
  });
  return o;
}
function lerLotes_(ss) {
  var sh = ss.getSheetByName('AppLotes'), o = {};
  if (!sh || sh.getLastRow() < 2) return o;
  sh.getRange(2, 1, sh.getLastRow() - 1, 4).getValues().forEach(function (r) {
    if (r[0] === '') return;
    (o[String(r[0])] = o[String(r[0])] || []).push({ categoria: String(r[1]).trim(), cabecas: num_(r[2]), peso: num_(r[3]) });
  });
  return o;
}
function datasModulo_(mod) {
  var all = lerDatas_(SpreadsheetApp.openById(IDS.MANEJO)), o = {};
  Object.keys(all).forEach(function (k) { var p = k.split('||'); if (p[0] === String(mod)) o[p[1]] = all[k]; });
  return o;
}
function lotesModulo_(mod) { return lerLotes_(SpreadsheetApp.openById(IDS.MANEJO))[String(mod)] || []; }

function meus_(u) {
  var log = log_();
  var n = log.getLastRow();
  if (n < 2) return [];
  var ini = Math.max(2, n - 300);
  var lim = new Date(Date.now() - 7 * 864e5);
  return log.getRange(ini, 1, n - ini + 1, 8).getValues()
    .filter(function (r) { return r[4] instanceof Date && r[4] >= lim && (u.admin || r[2] === u.nome); })
    .map(function (r) { return { id: r[0], tipo: r[1], user: r[2], quando: r[4].toISOString(), d: JSON.parse(r[5] || '{}'), pode: JSON.parse(r[6] || '[]').length > 0, sit: String(r[7] || 'OK') }; })
    .reverse();
}

// Log completo para a tela "Log" do app (Hugo e Gustavo): quem lançou, quando e o quê.
function logTudo_() {
  var log = log_(), n = log.getLastRow();
  if (n < 2) return [];
  return log.getRange(2, 1, n - 1, 8).getValues().map(function (r) {
    var d = {}; try { d = JSON.parse(r[5] || '{}'); } catch (e) {}
    var cel = r[3] instanceof Date ? r[3].toISOString() : '', rec = r[4] instanceof Date ? r[4].toISOString() : '';
    return { tipo: String(r[1]), user: String(r[2]), cel: cel || rec, rec: rec, d: d, sit: String(r[7] || 'OK') };
  }).reverse();
}

/* ---------------- regras e avisos ---------------- */

function regrasSheet_() {
  var sh = sheet_(IDS.GADO, 'REGRAS', ['Regra', 'Descrição', 'Limite', 'Ativa']);
  var tem = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().map(function (r) { return String(r[0]); }) : [];
  REGRAS_PADRAO.forEach(function (r) { if (tem.indexOf(r[0]) < 0) sh.appendRow(r); });
  sh.getRange('A:A').setNumberFormat('@');
  return sh;
}
function lerRegras_() {
  var o = {};
  regrasSheet_().getDataRange().getValues().slice(1).forEach(function (r) {
    if (r[0]) o[r[0]] = { desc: String(r[1]), limite: num_(r[2]), ativa: String(r[3]).toUpperCase() === 'SIM' };
  });
  return o;
}

function diasEntre_(iso, hojeIso) {
  if (!iso) return null;
  var a = iso.split('-'), b = hojeIso.split('-');
  return Math.round((Date.UTC(+b[0], b[1] - 1, +b[2]) - Date.UTC(+a[0], a[1] - 1, +a[2])) / 864e5);
}
function isoT_(iso) { var a = iso.split('-'); return Date.UTC(+a[0], a[1] - 1, +a[2]); }
function tIso_(t) { return new Date(t).toISOString().slice(0, 10); }
function somaDias_(iso, n) {
  var a = iso.split('-'); var d = new Date(Date.UTC(+a[0], a[1] - 1, +a[2] + n));
  return d.toISOString().slice(0, 10);
}

// mesma conta do app de manejo antigo
function calcModulo_(mod, datas, lotes, hoje, med) {
  var cm = med ? capMedida_(mod, med) : null;
  mod = { n: mod.n, area: mod.area, cap: cm ? cm.cap : mod.cap, pastos: mod.pastos };
  var lote = lotes[String(mod.n)] || [], ua = 0, cab = 0, somaPeso = 0;
  lote.forEach(function (l) { ua += l.cabecas * l.peso / UA_KG; cab += l.cabecas; somaPeso += l.cabecas * l.peso; });
  var pesoMedio = cab > 0 ? somaPeso / cab : 280;
  var status = 'semlote';
  if (cab > 0) status = ua > mod.cap + 0.5 ? 'acima' : (ua < mod.cap * 0.85 ? 'aumentar' : 'ok');
  var difCab = Math.round((mod.cap - ua) / (pesoMedio / UA_KG));
  var ps = mod.pastos.map(function (p) { return { nome: p[0], dias: p[1], entrada: '', saida: '' }; });
  var prevT = null;
  for (var i = 0; i < ps.length; i++) {
    var ent = datas[mod.n + '||' + ps[i].nome] || '';
    var entT = ent ? isoT_(ent) : (i > 0 ? prevT : null), saiT = entT !== null ? entT + ps[i].dias * 864e5 : null;
    ps[i].entrada = entT !== null ? tIso_(entT) : ''; ps[i].saida = saiT !== null ? tIso_(saiT) : ''; prevT = saiT;
  }
  var at = -1;
  for (var j = 0; j < ps.length; j++) if (ps[j].entrada && ps[j].entrada <= hoje) at = j;
  var atrasado = at >= 0 && hoje > ps[at].saida;
  return { ua: ua, cab: cab, status: status, difCab: difCab, pastos: ps, atual: at >= 0 ? ps[at] : null, atrasado: atrasado,
           diasAtraso: atrasado ? diasEntre_(ps[at].saida, hoje) : 0, faltam: at >= 0 && !atrasado ? diasEntre_(hoje, ps[at].saida) : null };
}

function avisos_(D) {
  var R = D.regras, hoje = D.hoje, av = [];
  var on = function (k) { return R[k] && R[k].ativa; }, lim = function (k) { return R[k] ? R[k].limite : 0; };
  if (on('semi_sem_trato')) D.semi.pastos.forEach(function (p) {
    if (!p.bois) return;
    var u = D.semi.ultTrato[p.pasto], d = u ? diasEntre_(u.data, hoje) : null;
    if (d === null || d >= lim('semi_sem_trato')) av.push({ k: 'trato', t: 'Pasto ' + p.pasto + ' (' + p.bois + ' bois) sem trato há ' + (d === null ? 'muitos' : d) + ' dias' });
  });
  D.rot.modulos.forEach(function (m) {
    var c = calcModulo_(m, D.rot.datas, D.rot.lotes, hoje, D.rot.med);
    if (!c.cab) return;
    if (on('rot_passou') && c.atrasado && c.diasAtraso >= lim('rot_passou'))
      av.push({ k: 'rot', t: 'Módulo ' + m.n + ': passou da retirada do ' + c.atual.nome + ' (venceu ' + br_(c.atual.saida) + ', ' + c.diasAtraso + ' d)' });
    else if (on('rot_antes') && c.atual && c.faltam !== null && c.faltam <= lim('rot_antes'))
      av.push({ k: 'rot', t: 'Módulo ' + m.n + ': tirar do ' + c.atual.nome + ' ' + (c.faltam === 0 ? 'hoje' : 'em ' + c.faltam + ' dia(s)') + ' (' + br_(c.atual.saida) + ')' });
    if (on('rot_lotacao') && c.status === 'acima')
      av.push({ k: 'rot', t: 'Módulo ' + m.n + ': lotação acima (' + Math.round(c.ua) + '/' + Math.round(m.cap) + ' UA · tirar ~' + Math.abs(c.difCab) + ' cab)' });
  });
  if (on('medicao')) D.rot.modulos.forEach(function (m) {
    if (!(D.rot.lotes[String(m.n)] || []).length) return;
    var cm = capMedida_(m, D.rot.med), d = cm ? diasEntre_(cm.data, hoje) : null;
    if (d === null || d >= lim('medicao')) av.push({ k: 'rot', t: 'Módulo ' + m.n + ': ' + (d === null ? 'sem medição de forragem' : 'última medição de forragem há ' + d + ' dias') });
  });
  if (on('sem_chuva')) {
    var ult = D.chuva.filter(function (c) { return c[1] > 0; }).slice(-1)[0];
    var dc = ult ? diasEntre_(ult[0], hoje) : null;
    if (dc !== null && dc >= lim('sem_chuva')) av.push({ k: 'chuva', t: dc + ' dias sem chuva (última: ' + br_(ult[0]) + ')' });
  }
  Object.keys(D.bebedouros).forEach(function (l) { // 2 regras (Hugo 11/11/2026): TIP 7 dias, rotacionado 30 dias
    var k = /^Módulo /.test(l) ? 'bebedouro_rot' : 'bebedouro';
    if (!on(k)) return;
    var d = diasEntre_(D.bebedouros[l].data, hoje);
    if (d >= lim(k)) av.push({ k: 'beb', t: 'Bebedouro ' + l + ' sem lavar há ' + d + ' dias' });
  });
  if (on('cocho')) D.rot.modulos.forEach(function (m) {
    if (!(D.rot.lotes[String(m.n)] || []).length) return;
    var u = D.ultCocho[String(m.n)];
    if (!u) return;
    var d = diasEntre_(u.data, hoje);
    if (d >= lim('cocho')) av.push({ k: 'cocho', t: 'Cocho do módulo ' + m.n + ' sem abastecer há ' + d + ' dias' });
  });
  if (on('maquina')) D.maquinas.forEach(function (m) {
    var h = D.maqHist.filter(function (x) { return x.maquina === m.nome; })[0];
    var d = h ? diasEntre_(h.data, hoje) : null;
    if (d !== null && d >= lim('maquina')) av.push({ k: 'maq', t: m.nome + ' sem lançamento há ' + d + ' dias' });
  });
  return av;
}

/* ---------------- Telegram ---------------- */

function configurarTelegram() {
  var props = PropertiesService.getScriptProperties();
  var token = props.getProperty('TELEGRAM_TOKEN');
  if (!token) throw new Error('Falta TELEGRAM_TOKEN nas Propriedades do script');
  var r = JSON.parse(UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/getUpdates', { muteHttpExceptions: true }).getContentText());
  var chat = null;
  (r.result || []).forEach(function (u) {
    var m = u.message || u.my_chat_member || u.channel_post;
    if (m && m.chat && (m.chat.type === 'group' || m.chat.type === 'supergroup')) chat = m.chat;
  });
  if (!chat) throw new Error('Não achei o grupo. Ponha o bot no grupo e mande uma mensagem lá, depois rode de novo.');
  props.setProperty('TELEGRAM_CHAT', String(chat.id));
  horarioAvisos();
  telegram_('✅ Avisos da Fazenda Lorenzetti ligados neste grupo (' + chat.title + '). Conferência 1 vez por dia às 5h.');
  Logger.log('Grupo: ' + chat.title + ' (' + chat.id + ')');
}

// 1 alerta por dia às 5h (Hugo, 10/11/2026). Rodar esta função de novo se mudar o horário.
function horarioAvisos() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'enviarAvisos') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('enviarAvisos').timeBased().atHour(5).nearMinute(0).everyDays(1).inTimezone(TZ).create();
}

function enviarAvisos() {
  var D = dados_({ id: 'robo', nome: 'Robô', admin: true });
  var av = D.avisos;
  var hora = Utilities.formatDate(new Date(), TZ, 'dd/MM HH:mm');
  var tt = tarefasTexto_(D.tarefas, D.hoje);
  if (!av.length) { telegram_('🟢 ' + hora + ' — Fazenda sem pendências.' + (tt ? '\n\n' + tt : '')); return; }
  var ic = { trato: '🌾', rot: '🔄', chuva: '⛈️', beb: '💧', cocho: '🧂', maq: '🚜' };
  telegram_('⚠️ Avisos da fazenda — ' + hora + '\n\n' + av.map(function (a) { return (ic[a.k] || '•') + ' ' + a.t; }).join('\n') + (tt ? '\n\n' + tt : ''));
}

function telegram_(texto) {
  var props = PropertiesService.getScriptProperties();
  var token = props.getProperty('TELEGRAM_TOKEN'), chat = props.getProperty('TELEGRAM_CHAT');
  if (!token || !chat) return;
  UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    payload: JSON.stringify({ chat_id: chat, text: texto.slice(0, 4000) })
  });
}

/* ---------------- utilidades ---------------- */

// lê valores trocando a coluna de data pelo texto que aparece na planilha (evita erro de fuso)
function valsData_(rng, colData) {
  var v = rng.getValues(), d = rng.getDisplayValues();
  v.forEach(function (r, i) { if (r[colData] instanceof Date) r[colData] = isoBr_(d[i][colData]); });
  return v;
}


function sheet_(id, nome, cab) {
  var ss = SpreadsheetApp.openById(id);
  var sh = ss.getSheetByName(nome);
  if (!sh) {
    sh = ss.insertSheet(nome, ss.getSheets().length);
    sh.getRange(1, 1, 1, cab.length).setValues([cab]).setFontWeight('bold').setBackground('#1F3D2B').setFontColor('#ffffff');
    sh.setFrozenRows(1);
    sh.getRange('A:A').setNumberFormat('dd/mm/yyyy');
  }
  return sh;
}

function ultimaLinha_(sh, col) {
  var n = sh.getLastRow();
  if (n < 1) return 0;
  var v = sh.getRange(1, col, n, 1).getValues();
  for (var i = v.length - 1; i >= 0; i--) if (v[i][0] !== '' && v[i][0] !== null) return i + 1;
  return 0;
}

function ultimas_(sh, ncol, qtd) {
  if (!sh || sh.getLastRow() < 2) return [];
  var ini = Math.max(2, sh.getLastRow() - qtd + 1);
  return valsData_(sh.getRange(ini, 1, sh.getLastRow() - ini + 1, ncol), 0).filter(function (r) { return r[0] !== ''; }).reverse();
}

function ultimoPor_(sh, keyCol, dateCol, ncol) {
  var o = {};
  if (!sh || sh.getLastRow() < 2) return o;
  valsData_(sh.getRange(2, 1, sh.getLastRow() - 1, ncol), dateCol).forEach(function (r) {
    if (!isIso_(r[dateCol])) return;
    var k = String(r[keyCol]); var dt = iso_(r[dateCol]);
    if (k && (!o[k] || o[k].data < dt)) o[k] = { data: dt, obs: String(r[2] || ''), user: String(r[3] || '') };
  });
  return o;
}

function ordenaPastos_(l) {
  var u = [];
  l.forEach(function (p) { if (p && u.indexOf(p) < 0) u.push(p); });
  return u.sort(function (a, b) {
    var na = parseInt(a, 10), nb = parseInt(b, 10);
    var ka = isNaN(na) ? (/^S\d/.test(a) ? 2000 + parseInt(a.slice(1), 10) : 3000) : na * 10 + (a.length > String(na).length ? 1 : 0);
    var kb = isNaN(nb) ? (/^S\d/.test(b) ? 2000 + parseInt(b.slice(1), 10) : 3000) : nb * 10 + (b.length > String(nb).length ? 1 : 0);
    return ka - kb || (a < b ? -1 : 1);
  });
}

function data_(s) {
  if (!s) return new Date();
  var p = String(s).split('-');
  return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]), 12, 0, 0);
}
function isoData_(s) { return Utilities.formatDate(data_(s), TZ, 'yyyy-MM-dd'); }
function iso_(d) {
  if (d instanceof Date) return Utilities.formatDate(d, LER_TZ, 'yyyy-MM-dd'); // fuso da planilha que está sendo lida
  return isoBr_(d);
}
function isIso_(s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s)); }
function isoBr_(s) {
  var m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(String(s || ''));
  return m ? m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2) : String(s || '');
}
function br_(iso) { var p = String(iso || '').split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : iso; }
function num_(x) {
  if (typeof x === 'number') return x;
  var s = String(x || '').trim();
  if (!s) return 0;
  if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  var n = parseFloat(s);
  return isNaN(n) ? 0 : n;
}
function norm_(s) { return String(s || '').toUpperCase().trim(); }
function up_(s) { return String(s || '').toUpperCase(); }
function assina_(u) { return ' [APP ' + u.nome.toUpperCase() + ']'; }

/* Testes manuais no editor */
function testeDados() { var d = dados_({ id: 'hugo', nome: 'Hugo', admin: true }); Logger.log(JSON.stringify(d).length + ' bytes; avisos: ' + JSON.stringify(d.avisos)); }
function autorizar() { DriveApp.getRootFolder(); UrlFetchApp.fetch('https://api.telegram.org'); ScriptApp.getProjectTriggers(); }


/* ---------------- compras de gado (aba COMPRAS do CONTROLE GADO; só Hugo e Rui) ---------------- */
var PASTA_COMPRAS = 'ID_PASTA_COMPRAS'; // Drive: COMPRA DE GADO (PDFs "NNN - dd-mm-aa Vendedor.pdf")
function podeCompras_(u) { return u && (u.id === 'hugo' || u.id === 'rui'); }
function pdfsCompras_() {
  var out = {}, it = DriveApp.getFolderById(PASTA_COMPRAS).getFiles();
  while (it.hasNext()) {
    var f = it.next(); if (f.isTrashed()) continue;
    var mm = /^(\d{3}(?:-\d{3})?) - /.exec(f.getName());
    if (mm && f.getMimeType() === 'application/pdf') { var k = mm[1]; if (!out[k] || out[k].getLastUpdated() < f.getLastUpdated()) out[k] = f; }
  }
  return out;
}
function lerCompras_(gl) {
  var sh = gl.getSheetByName('COMPRAS');
  if (!sh || sh.getLastRow() < 2) return [];
  var pdfs = pdfsCompras_();
  return sh.getRange(2, 1, sh.getLastRow() - 1, 15).getDisplayValues().filter(function (r) { return r[0]; }).map(function (r) {
    var cod = String(r[0]).trim(); if (/^\d{1,3}$/.test(cod)) cod = ('00' + cod).slice(-3);
    return { cod: cod, data: r[1], vend: r[2], dest: r[3], m: num_(r[4]), f: num_(r[5]), custo: r[6],
      ck: { nf: r[7], gta: r[8], pag: r[9], frete: r[10], com: r[11], ctrl: r[12], plan: r[13] }, pend: r[14], pdf: pdfs[cod] ? pdfs[cod].getName() : '' };
  });
}
// Devolve o PDF de uma compra (só da pasta COMPRA DE GADO; só Hugo e Rui).
function pdfCompra_(cod, u) {
  if (!podeCompras_(u)) return { ok: false, erro: 'Sem acesso às compras' };
  var f = pdfsCompras_()[String(cod || '').trim()];
  if (!f) return { ok: false, erro: 'PDF não encontrado' };
  return { ok: true, nome: f.getName(), pdf: Utilities.base64Encode(f.getBlob().getBytes()) };
}

function testeCompras() { var c = lerCompras_(SpreadsheetApp.openById(IDS.GADO)); Logger.log(c.length + ' ' + JSON.stringify(c[0]) + ' ' + JSON.stringify(c[c.length-1])); var p = pdfCompra_('032', {id:'hugo'}); Logger.log(p.ok + ' ' + p.nome + ' ' + (p.pdf||'').length); }


/* ---------------- pesagem de compra (v2.34; Hugo e Gustavo pelo app) ----------------
 * Ao sincronizar: grava uma linha por grupo de preço na aba PESAGENS do CONTROLE GADO, abre a compra na aba COMPRAS
 * (se o código ainda não estiver lá, com o checklist em FALTA) e guarda o PDF da pesagem na pasta COMPRA DE GADO
 * como "NNN - dd-mm-aa Vendedor - pesagem.pdf". Arroba = peso vivo ÷ 30.
 */
var PES_CAB = ['Código', 'Data', 'Vendedor', 'Destino', 'Grupo', 'Sexo', 'Cabeças', 'Peso total (kg)', 'Média (kg)', 'Arrobas', 'R$/@', 'Valor (R$)', 'Pesado por', 'Pesos (nº:kg)', 'PDF'];
function podePesagem_(u) { return u && (u.id === 'hugo' || u.id === 'gustavo'); }
function codCompra_(v) { var c = String(v === null || v === undefined ? '' : v).trim(); return /^\d{1,3}$/.test(c) ? ('00' + c).slice(-3) : c; }
// código na coluna J dos Lançamentos: um ou mais, separados por barra ("5/14" vira "005/014")
function codLanc_(v) { return String(v === null || v === undefined ? '' : v).split('/').map(codCompra_).filter(String).join('/'); }
function ultCompra_(gl) {
  var n = 0;
  ['COMPRAS', 'PESAGENS'].forEach(function (aba) {
    var sh = gl.getSheetByName(aba);
    if (!sh || sh.getLastRow() < 2) return;
    sh.getRange(2, 1, sh.getLastRow() - 1, 1).getDisplayValues().forEach(function (r) {
      (String(r[0]).match(/\d{1,3}/g) || []).forEach(function (x) { n = Math.max(n, Number(x)); });
    });
  });
  return n;
}
function salvaPdfCompra_(dataUrl, cod, iso, vend) {
  var mm = /^data:application\/pdf;base64,(.*)$/.exec(String(dataUrl || ''));
  if (!mm) return '';
  var p = String(iso || '').split('-'), dt = p.length === 3 ? p[2] + '-' + p[1] + '-' + p[0].slice(2) : '';
  var nome = (cod + ' - ' + dt + ' ' + vend + ' - pesagem').replace(/[\\\/:*?"<>|]/g, ' ').slice(0, 120) + '.pdf';
  return DriveApp.getFolderById(PASTA_COMPRAS).createFile(Utilities.newBlob(Utilities.base64Decode(mm[1]), 'application/pdf', nome)).getUrl();
}
function pesagem_(d, u, pdf) {
  if (!podePesagem_(u)) throw new Error('Pesagem de compra é só para Hugo e Gustavo');
  var cod = codCompra_(d.cod);
  if (!/^\d{3}$/.test(cod)) throw new Error('Código da compra inválido: ' + cod);
  var gs = (d.grupos || []).filter(function (g) { return g && g.pesos && g.pesos.length; });
  if (!gs.length) throw new Error('Pesagem sem animais');
  var data = data_(d.data), vend = String(d.vend || '').trim(), dest = 'Faz. ' + (d.fazenda || 'Lorenzetti'), quem = d.por || u.nome;
  var url = pdf ? salvaPdfCompra_(pdf, cod, d.data, vend) : '';
  var gl = SpreadsheetApp.openById(IDS.GADO);
  var sh = sheet_(IDS.GADO, 'PESAGENS', PES_CAB);
  var locs = [], m = 0, f = 0, valor = 0;
  gs.forEach(function (g, i) {
    var kg = 0;
    g.pesos.forEach(function (p) { kg += num_(p[1]); });
    var arr = kg / 30, v = arr * num_(g.preco);
    if (g.sexo === 'F') f += g.pesos.length; else m += g.pesos.length;
    valor += v;
    var row = ultimaLinha_(sh, 1) + 1;
    sh.getRange(row, 1).setNumberFormat('@');
    sh.getRange(row, 14).setNumberFormat('@'); // "1:455" não pode virar hora
    sh.getRange(row, 1, 1, PES_CAB.length).setValues([[cod, data, vend, dest, gs.length > 1 ? i + 1 : 1, g.sexo === 'F' ? 'Fêmeas' : 'Machos', g.pesos.length,
      kg, Math.round(kg / g.pesos.length * 100) / 100, Math.round(arr * 100) / 100, num_(g.preco), Math.round(v * 100) / 100, quem,
      g.pesos.map(function (p) { return p[0] + ':' + p[1]; }).join('; '), url]]);
    sh.getRange(row, 2).setNumberFormat('dd/mm/yyyy');
    locs.push(loc_(IDS.GADO, sh, row, 1, PES_CAB.length));
  });
  // abre a compra na aba COMPRAS, se o código ainda não estiver lá
  var cs = gl.getSheetByName('COMPRAS');
  if (cs) {
    var n = cs.getLastRow(), ja = false;
    if (n > 1) cs.getRange(2, 1, n - 1, 1).getDisplayValues().forEach(function (r) { if (codCompra_(r[0]) === cod) ja = true; });
    if (!ja) {
      var row = ultimaLinha_(cs, 1) + 1, F = 'FALTA';
      cs.getRange(row, 1).setNumberFormat('@');
      cs.getRange(row, 1, 1, 15).setValues([[cod, data, vend, dest, m, f, Math.round(valor * 100) / 100, F, F, F, F, F, F, F,
        'Aberta pela pesagem do app (' + quem + ', ' + Utilities.formatDate(data, TZ, 'dd/MM/yyyy') + '). Falta NF, GTA, pagamento, frete e comissão.']]);
      cs.getRange(row, 2).setNumberFormat('dd/mm/yyyy');
      cs.getRange(row, 7).setNumberFormat('"R$" #,##0.00');
      locs.push(loc_(IDS.GADO, cs, row, 1, 15));
    }
  }
  return locs;
}
