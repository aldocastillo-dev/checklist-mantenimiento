/* ReporteMtto
   Espejo digital del «Check list entrega trabajos de mantenimiento» autorizado por el mandante:
   cada recuadro de la hoja física tiene su equivalente en la pantalla.
   Versión final (mejoras previas al Avance 9): un checklist es un área con varias actividades, la firma se guarda,
   el documento se imprime o descarga en el formato oficial («Hoja X de Y»), se muestran las horas del turno contra
   la meta, y el programador administra el catálogo de áreas, equipos y sub equipos.
   La pantalla solo acompaña: los permisos los deciden el servidor (src/api/) y la base de datos (RLS).
   Ver docs/robustecimiento.md, docs/permisos.md y docs/validacion.md. */
(function () {
  'use strict';

  /* ---------- Catálogo de respaldo ----------
     El catálogo real lo administra el programador y se descarga del servidor (y se guarda en el teléfono para
     usarlo sin señal). Esta lista solo se usa si el teléfono nunca pudo descargarlo. */
  var BASES_3_LINEAS = ['Chancador', 'Apron Primario', 'Correa de Finos', 'Apron Secundario', 'Correa Sacrificio', 'Correa Intermedia'];
  var EQ_CHANCADO = [];
  ['L1', 'L2', 'L3'].forEach(function (l) {
    BASES_3_LINEAS.forEach(function (b) { EQ_CHANCADO.push(b + ' ' + l); });
  });
  EQ_CHANCADO.push('Correa Colectora Norte', 'Correa Reversible');
  var CAT_RESPALDO = {
    'Superficie': [],
    'Chancado': EQ_CHANCADO,
    'Transporte intermedio': EQ_CHANCADO,
    'Transporte principal': ['Alimentador Norte', 'Alimentador Sur', 'Correa Nivel 1', 'Correa Transferencia',
      'Correa Principal 1', 'Correa Principal 2', 'Correa Overland', 'Alimentador 1', 'Alimentador 2',
      'Correa Pila Mina', 'Correa Complementaria', 'Correa 442']
  };

  var DOMINIO_USUARIOS = 'example.com';         // dominio de las cuentas que se crean con un usuario y sin correo real
  var CLAVE_SES = 'reportemtto.sesion';         // sesión iniciada en este navegador
  var CLAVE_PEND = 'reportemtto.pendientes';    // + id del usuario: pendientes de cada cuenta por separado
  var CLAVE_CAT = 'reportemtto.catalogo';       // última copia del catálogo, para usarlo sin señal
  var ESTADOS = { pendiente: 'Pendiente de envío', enviado: 'Enviado', recibido: 'Recibido ✓', anulado: 'Anulado' };
  var META_MIN = 9 * 60;    // meta de horas por turno en Sigma: 12 h de turno − 2 h de traslado − 1 h de colación
  var MAX_ACT = 20;         // actividades por checklist (igual que el servidor)

  var S = {
    sesion: leerSesion(),
    senal: true,
    draft: null,
    firmado: false,
    pendientes: [],
    last: null,
    siguienteId: 1,
    lista: { estado: 'cargando', datos: [], status: 0, mensaje: '' },
    mios: { estado: 'nada', datos: [] },           // mis checklists, para las horas del turno y los cruces
    filtroEstado: 'todos', filtroTurno: 'todos', filtroArea: 'todos',
    filtroPersona: 'todos', filtroTexto: '', rango: { desde: '', hasta: '' },   // bandeja: persona, búsqueda y fechas
    turnoDiaExcel: 'A',
    orden: 'envio',                                                              // bandeja: 'envio' o 'turno'                                                          // exportar: qué letra es el turno día
    detalle: { estado: 'cargando', dato: null, status: 0, mensaje: '' },
    catalogo: leerCatalogo(),
    cat: { estado: 'nada', mensaje: '', verQuitados: false },
    ocupado: false,
    enviando: false,
    reenviando: false,
    pocInvalido: false,
    avisoLogin: '',
    emailLogin: ''
  };

  /* ---------- Sesión ---------- */
  function leerSesion() {
    try {
      var s = JSON.parse(localStorage.getItem(CLAVE_SES) || 'null');
      return (s && s.access_token && s.usuario) ? s : null;
    } catch (e) { return null; }
  }
  function guardarSesion(s) {
    S.sesion = s;
    try { if (s) localStorage.setItem(CLAVE_SES, JSON.stringify(s)); else localStorage.removeItem(CLAVE_SES); } catch (e) { /* queda en memoria */ }
  }
  function U() { return (S.sesion && S.sesion.usuario) || { nombre: '', cargo: '', empresa: '', rol: '' }; }
  function esSupervisor() { return U().rol === 'supervisor' || U().rol === 'capataz'; }
  function esProgramador() { return U().rol === 'programador'; }
  function inicio() { return esSupervisor() ? 'p1' : 'lista'; }

  // Llama al servidor con el token de la sesión. Si el token venció, intenta renovarlo una vez.
  function pedir(metodo, url, cuerpo, ya) {
    var ctrl = new AbortController();
    var t = setTimeout(function () { ctrl.abort(); }, 10000);
    var h = { 'Content-Type': 'application/json' };
    if (S.sesion) h.Authorization = 'Bearer ' + S.sesion.access_token;
    return fetch(url, { method: metodo, headers: h, body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo), signal: ctrl.signal })
      .then(function (r) {
        clearTimeout(t);
        return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.status >= 200 && r.status < 300, status: r.status, datos: j || {} }; });
      })
      .catch(function () { clearTimeout(t); return { ok: false, status: 0, datos: { mensaje: 'No pudimos conectar con el sistema. Revisa tu señal y reintenta: no es un error tuyo.' } }; })
      .then(function (r) {
        if (r.status !== 401 || ya || !S.sesion || !S.sesion.refresh_token || url === '/api/sesion') return r;
        return renovar().then(function (bien) { return bien ? pedir(metodo, url, cuerpo, true) : r; });
      });
  }
  function renovar() {
    return pedir('POST', '/api/sesion', { refresh_token: S.sesion.refresh_token }, true).then(function (r) {
      if (r.ok && r.datos.access_token) { guardarSesion(r.datos); return true; }
      return false;
    });
  }
  function irALogin(mensaje) {
    guardarSesion(null);
    S.pendientes = [];
    S.mios = { estado: 'nada', datos: [] };
    S.lista = { estado: 'cargando', datos: [], status: 0, mensaje: '' };
    quitarFiltros(); S.rango = { desde: '', hasta: '' }; S.orden = 'envio';   // la próxima cuenta parte sin los filtros de la anterior
    S.avisoLogin = mensaje || '';
    go('login');
  }
  function mensajeDe(r, porDefecto) {
    if (r.status === 0 || r.status >= 500) return (r.datos && r.datos.mensaje) || 'No pudimos conectar con el sistema. No es un error tuyo: reintenta en un momento.';
    return (r.datos && r.datos.mensaje) || porDefecto;
  }

  /* ---------- Catálogo (áreas → equipos → sub equipos) ---------- */
  function leerCatalogo() {
    try {
      var v = JSON.parse(localStorage.getItem(CLAVE_CAT) || 'null');
      return Array.isArray(v) ? v : null;
    } catch (e) { return null; }
  }
  function guardarCatalogo(filas) {
    S.catalogo = filas;
    try { localStorage.setItem(CLAVE_CAT, JSON.stringify(filas)); } catch (e) { /* queda en memoria */ }
  }
  // Si el catálogo llega cuando la persona aún no empieza a escribir, se actualizan las listas de P1.
  function refrescarP1SiVacio(bien) {
    if (bien && ruta() === 'p1' && !S.draft.area && document.activeElement && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
      vistaP1(); reengancharIr();
    }
  }
  function cargarCatalogo() {
    if (!S.sesion || !S.senal) return Promise.resolve(false);
    return pedir('GET', '/api/catalogo').then(function (r) {
      if (r.ok && Array.isArray(r.datos.catalogo)) { guardarCatalogo(r.datos.catalogo); return true; }
      return false;
    });
  }
  function porNombre(a, b) { return a.nombre.localeCompare(b.nombre, 'es', { numeric: true }); }
  function hijos(padre, tipo, conQuitados) {
    return (S.catalogo || []).filter(function (c) {
      return c.tipo === tipo && (c.padre || null) === (padre || null) && (conQuitados || c.activo);
    }).sort(porNombre);
  }
  function itemPorNombre(padre, tipo, nombre) {
    return (S.catalogo || []).filter(function (c) { return c.tipo === tipo && (c.padre || null) === (padre || null) && c.nombre === nombre; })[0] || null;
  }
  function areasCat() {
    if (!S.catalogo) return Object.keys(CAT_RESPALDO);
    return hijos(null, 'area').map(function (c) { return c.nombre; });
  }
  function equiposCat(area) {
    if (!S.catalogo) return CAT_RESPALDO[area] || [];
    var a = itemPorNombre(null, 'area', area);
    return a ? hijos(a.id, 'equipo').map(function (c) { return c.nombre; }) : [];
  }
  function subsCat(area, equipo) {
    if (!S.catalogo) return [];
    var a = itemPorNombre(null, 'area', area);
    var e = a && itemPorNombre(a.id, 'equipo', equipo);
    return e ? hijos(e.id, 'sub').map(function (c) { return c.nombre; }) : [];
  }

  /* ---------- Pendientes guardados en el teléfono ----------
     Se guardan en el navegador (localStorage), separados por cuenta, para que no se pierdan si se cierra la pestaña.
     Si el navegador no deja guardar (modo privado, almacenamiento bloqueado), siguen solo en memoria. */
  function clavePend() { return CLAVE_PEND + '.' + U().id; }
  function leerPendientes() {
    if (!S.sesion) return [];
    try {
      var v = JSON.parse(localStorage.getItem(clavePend()) || '[]');
      return Array.isArray(v) ? v : [];
    } catch (e) { return []; }
  }
  function guardarPendientes() {
    if (!S.sesion) return;
    try { localStorage.setItem(clavePend(), JSON.stringify(S.pendientes)); } catch (e) { /* sin almacenamiento: queda en memoria */ }
  }
  function agregarPendiente(reg) { S.pendientes.push(reg); guardarPendientes(); }
  // Código único de cada checklist: si se envía dos veces (dos pestañas, doble toque), el servidor guarda una sola fila.
  function nuevoIdEnvio() {
    try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (e) { /* sigue abajo */ }
    return 'e' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
  }
  function idDesdeDatos(c) {
    var t = [c.id, c.fecha, c.turno, c.inicio, c.termino, c.area, c.equipo, c.equipoAct, c.detalle, c.trab].join('|');
    var h1 = 5381, h2 = 52711;
    for (var i = 0; i < t.length; i++) { var k = t.charCodeAt(i); h1 = (h1 * 33) ^ k; h2 = (h2 * 31) ^ k; }
    return 'p-' + (h1 >>> 0).toString(36) + '-' + (h2 >>> 0).toString(36);
  }
  // Un pendiente guardado por la versión anterior (una sola actividad) se lee como un checklist de una actividad.
  function normalizarReg(c) {
    if (!c.acts) {
      c.acts = [{ equipo: c.equipo || '', sub: c.equipoAct || '', detalle: c.detalle || '', inicio: c.inicio || '', termino: c.termino || '', n_ot: c.n_ot || '' }];
    }
    return c;
  }
  function cargarPendientes() {
    S.pendientes = leerPendientes();
    S.pendientes.forEach(function (c) {
      if (c.id >= S.siguienteId) S.siguienteId = c.id + 1;
      if (!c.idEnvio) c.idEnvio = idDesdeDatos(c);
      normalizarReg(c);
    });
    guardarPendientes();
  }

  function nuevaAct(desde) {
    return { equipo: '', equipoOtro: '', sub: '', subOtro: '', detalle: '', inicio: desde || '', termino: '', n_ot: '' };
  }
  // N° de trabajadores con que parte un checklist nuevo: el último que usó esa persona, o 4 (la cuadrilla más común).
  var TRAB_INICIAL = 4;
  function trabajadoresInicial() {
    try {
      var v = parseInt(localStorage.getItem('reportemtto.trab.' + (U().id || '')), 10);
      return v >= 1 && v <= 50 ? v : TRAB_INICIAL;
    } catch (e) { return TRAB_INICIAL; }
  }
  function nuevoBorrador() {
    return {
      area: '', areaOtra: '', fecha: fechaTurnoAhora(), turno: turnoAhora(), fechaAuto: true,
      acts: [nuevaAct()], abierta: 0,
      obs: '', n_trabajadores: trabajadoresInicial(), min_traslado: '0', min_espera_bloqueo: '0',
      p1Ok: false, p2Ok: false,
      idEnvio: nuevoIdEnvio()   // uno por checklist: si el mismo se envía dos veces, el servidor guarda uno solo
    };
  }
  S.draft = nuevoBorrador();

  /* ---------- utilidades ---------- */
  var app = document.getElementById('app');
  var toastEl = document.getElementById('toast');
  var toastTimer = null;

  function esc(s) {
    return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function $(sel, root) { return (root || app).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || app).querySelectorAll(sel)); }
  function ctl(id) { return document.getElementById(id); }

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.className = 'on';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.className = ''; }, 3500);
  }

  function hoy() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function turnoAhora() {
    var h = new Date().getHours();
    return (h >= 8 && h < 20) ? 'día' : 'noche';
  }
  // Fecha del turno: el turno noche que empezó ayer a las 20:00 sigue siendo de ayer hasta las 08:00.
  function isoFecha(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function fechaTurnoAhora() {
    var d = new Date();
    if (d.getHours() < 8) d.setDate(d.getDate() - 1);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function horaAhora() {
    var d = new Date();
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  // Horas siempre en formato de 24 horas, sin depender de si el teléfono usa AM/PM.
  var HORA_OK = /^([01]\d|2[0-3]):[0-5]\d$/;
  // «1400», «14.00», «14 00» o «8:30» → «14:00» / «08:30». Si no se entiende, se devuelve tal cual (y la validación avisa).
  function normalizarHora(v) {
    var t = String(v || '').trim();
    if (!t) return '';
    var m = /^(\d{1,2})\s*[:.,h ]\s*(\d{2})$/.exec(t) || /^(\d{1,2})(\d{2})$/.exec(t.replace(/\s/g, ''));
    if (!m) return /^\d{1,2}$/.test(t) ? String(t).padStart(2, '0') + ':00' : t;
    return String(m[1]).padStart(2, '0') + ':' + m[2];
  }
  function aMin(hhmm) { var p = hhmm.split(':'); return parseInt(p[0], 10) * 60 + parseInt(p[1], 10); }
  function duracion(ini, fin) { return (aMin(fin) - aMin(ini) + 1440) % 1440; }
  function esEntero(v) { return /^\d+$/.test(String(v).trim()); }
  function fmt(n) { return String(Number(n).toFixed(1)).replace('.', ','); }
  function fmtHM(min) {
    var h = Math.floor(min / 60), m = min % 60;
    return h ? h + ' h' + (m ? ' ' + m + ' min' : '') : m + ' min';
  }
  function fmtFecha(iso) { var p = String(iso || '').split('-'); return p.length === 3 ? p[2] + '-' + p[1] + '-' + p[0] : esc(iso); }

  function areaFinal(d) { return d.area === '__otro' ? d.areaOtra.trim() : d.area; }
  function actFinal(a) {
    return {
      equipo: a.equipo === '__otro' ? a.equipoOtro.trim() : a.equipo,
      sub: a.sub === '__otro' ? a.subOtro.trim() : a.sub,
      detalle: a.detalle.trim(), inicio: a.inicio, termino: a.termino, n_ot: a.n_ot
    };
  }
  function durActs(acts) {
    return acts.reduce(function (s, a) { return s + ((a.inicio && a.termino && a.inicio !== a.termino) ? duracion(a.inicio, a.termino) : 0); }, 0);
  }
  function minutosDe(v) { return esEntero(v) ? parseInt(v, 10) : 0; }
  function horasHombre(dur, traslado, espera, trab) { return Math.round((dur + traslado + espera) * trab / 60 * 10) / 10; }
  function hhBorrador(d) {
    return horasHombre(durActs(d.acts), minutosDe(d.min_traslado), minutosDe(d.min_espera_bloqueo), parseInt(d.n_trabajadores, 10) || 0);
  }
  function equiposUnicos(acts) {
    var v = [];
    acts.forEach(function (a) { if (a.equipo && v.indexOf(a.equipo) < 0) v.push(a.equipo); });
    return v;
  }

  // Fila del servidor → datos para la pantalla
  function aVista(f) {
    var acts = (f.actividades || []).slice().sort(function (a, b) { return a.n - b.n; }).map(function (a) {
      return {
        id: a.id_actividad, n: a.n, equipo: a.equipo, sub: a.equipo_actividad, detalle: a.detalle_realizado,
        inicio: String(a.hora_inicio || '').slice(0, 5), termino: String(a.hora_termino || '').slice(0, 5),
        dur: a.duracion_min, n_ot: a.n_ot || ''
      };
    });
    return {
      id: f.id_checklist, area: f.area, equipo: f.equipo, acts: acts,
      obs: f.observaciones || '', fecha: f.fecha_turno, turno: f.turno,
      traslado: f.min_traslado, espera: f.min_espera_bloqueo, trab: f.n_trabajadores, hh: Number(f.horas_hombre),
      dur: f.duracion_min, estado: f.estado, cargo: f.cargo, autor: f.autor, empresa: f.empresa, creadoPor: f.creado_por,
      creadoEn: f.creado_en, recibidoEn: f.recibido_en, anuladoEn: f.anulado_en, motivo: f.motivo_anulacion || '',
      firma: f.firma || '', cambios: f.cambios || []
    };
  }
  // Checklist guardado en el teléfono → mismos datos que aVista (para la confirmación y el documento)
  function regAVista(c) {
    normalizarReg(c);
    return {
      id: c.folio || null, area: c.area, equipo: equiposUnicos(c.acts).join(', '),
      acts: c.acts.map(function (a, i) { return { n: i + 1, equipo: a.equipo, sub: a.sub, detalle: a.detalle, inicio: a.inicio, termino: a.termino, dur: duracion(a.inicio, a.termino), n_ot: a.n_ot }; }),
      obs: c.obs, fecha: c.fecha, turno: c.turno, traslado: c.traslado, espera: c.espera, trab: c.trab, hh: c.hh,
      dur: durActs(c.acts), estado: c.estado, cargo: c.cargo, autor: U().nombre, empresa: U().empresa, firma: c.firma || ''
    };
  }
  function fechaHora(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    return d.toLocaleDateString('es-CL') + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  // ¿La fecha del turno calza con cuándo se envió? Turno día: 08:00 a 20:00; noche: 20:00 a 08:00 del día siguiente.
  // Si se envió más de una hora antes de que empezara ese turno, la fecha está mal (típico: el turno noche enviado de madrugada
  // con la fecha del día siguiente). Si se envió más de un día después de que terminó, se envió atrasado.
  function revisarFecha(c) {
    if (!c.creadoEn || !c.fecha || c.estado === 'pendiente') return null;
    var ini = new Date(c.fecha + (c.turno === 'noche' ? 'T20:00:00' : 'T08:00:00'));
    var fin = new Date(ini.getTime() + 12 * 3600 * 1000), env = new Date(c.creadoEn);
    if (isNaN(ini) || isNaN(env)) return null;
    if (env < new Date(ini.getTime() - 3600 * 1000)) return { tipo: 'antes', texto: 'Se envió el ' + fechaHora(c.creadoEn) + ', antes de que empezara el turno ' + c.turno + ' del ' + fmtFecha(c.fecha) + '. Revisa la fecha y el turno.' };
    var horas = (env - fin) / 3600000;
    var dias = Math.floor(horas / 24);
    if (dias >= 1) return { tipo: 'tarde', texto: 'Se envió más de ' + dias + (dias === 1 ? ' día' : ' días') + ' después de terminado el turno (' + fechaHora(c.creadoEn) + ').' };
    return null;
  }
  function etiquetaEstado(e) { return '<span class="estado estado-' + esc(e) + '">' + esc(ESTADOS[e] || e) + '</span>'; }

  /* ---------- Horas del turno contra la meta ----------
     Cuenta, para la fecha y el turno: el tiempo de cada actividad más la espera de bloqueo (no es responsabilidad
     de Sigma). El traslado no cuenta, porque el turno ya descuenta 2 h de traslado. Los anulados no cuentan;
     los pendientes sin señal sí. */
  function cargarMios() {
    if (!esSupervisor() || !S.senal) return Promise.resolve();
    if (S.mios.estado === 'cargando') return Promise.resolve();
    S.mios.estado = 'cargando';
    return pedir('GET', '/api/checklists').then(function (r) {
      S.mios = r.ok ? { estado: 'ok', datos: (r.datos.checklists || []).map(aVista) } : { estado: 'error', datos: [] };
    });
  }
  function otrosDelTurno(fecha, turno) {
    var v = [];
    S.mios.datos.forEach(function (c) { if (c.fecha === fecha && c.turno === turno && c.estado !== 'anulado') v.push(c); });
    S.pendientes.forEach(function (p) {
      var c = regAVista(p);
      if (c.fecha === fecha && c.turno === turno && !(p.folio && v.some(function (x) { return x.id === p.folio; }))) v.push(c);
    });
    return v;
  }
  function minutosTurno(fecha, turno, extraActs, extraEspera) {
    var total = 0;
    otrosDelTurno(fecha, turno).forEach(function (c) { total += (c.dur || 0) + (c.espera || 0); });
    if (extraActs) total += durActs(extraActs) + (extraEspera || 0);
    return total;
  }
  function tarjetaHoras(fecha, turno, minutos, titulo) {
    var pct = Math.min(100, Math.round(minutos / META_MIN * 100));
    var falta = META_MIN - minutos;
    var msg = falta > 0
      ? 'Te faltan <strong>' + fmtHM(falta) + '</strong> para la meta de ' + (META_MIN / 60) + ' h.'
      : (falta === 0 ? '<strong>Meta de ' + (META_MIN / 60) + ' h completa.</strong>' : '<strong>Meta de ' + (META_MIN / 60) + ' h completa + ' + fmtHM(-falta) + ' extra.</strong>');
    var nota = S.mios.estado === 'ok' ? '' :
      '<p class="ayuda">' + (S.mios.estado === 'cargando' ? 'Cargando tus otros checklists del turno…' : 'No se pudieron cargar tus otros checklists de este turno (sin señal): la cifra puede ser menor que la real.') + '</p>';
    return '<div class="tarjeta horas-turno" aria-live="polite">' +
      '<span class="etiqueta">' + esc(titulo || 'Horas del turno') + ' · ' + fmtFecha(fecha) + ' · ' + esc(turno) + '</span>' +
      '<p class="cifra">' + fmtHM(minutos) + ' de ' + (META_MIN / 60) + ' h</p>' +
      '<div class="medidor" role="img" aria-label="' + pct + ' % de la meta"><span style="width:' + pct + '%"></span></div>' +
      '<p>' + msg + '</p>' +
      '<p class="ayuda">Cuenta el tiempo de las actividades más la espera de bloqueo; el traslado no se suma. Si haces horas extra, puedes pasar la meta.</p>' +
      nota + '</div>';
  }

  /* ---------- Cruces de horario (solo se avisa al capataz: tiene una sola cuadrilla) ---------- */
  function relTurno(hhmm, turno) { return (aMin(hhmm) - (turno === 'noche' ? 1200 : 480) + 1440) % 1440; }
  function cruces(d) {
    if (U().rol !== 'capataz') return [];
    var tramos = [];
    d.acts.forEach(function (a, i) {
      var f = actFinal(a);
      if (!f.inicio || !f.termino || f.inicio === f.termino) return;
      var ini = relTurno(f.inicio, d.turno);
      tramos.push({ ini: ini, fin: ini + duracion(f.inicio, f.termino), txt: 'la actividad ' + (i + 1) + ' (' + f.inicio + ' a ' + f.termino + ')' });
    });
    otrosDelTurno(d.fecha, d.turno).forEach(function (c) {
      c.acts.forEach(function (a) {
        if (!a.inicio || !a.termino) return;
        var ini = relTurno(a.inicio, c.turno);
        tramos.push({ ini: ini, fin: ini + duracion(a.inicio, a.termino), txt: (c.id ? 'el folio ' + c.id : 'un pendiente') + ' (' + a.inicio + ' a ' + a.termino + ')', otro: true });
      });
    });
    var avisos = [];
    for (var i = 0; i < tramos.length; i++) {
      for (var j = i + 1; j < tramos.length; j++) {
        if (tramos[i].otro && tramos[j].otro) continue;
        if (tramos[i].ini < tramos[j].fin && tramos[j].ini < tramos[i].fin) avisos.push(tramos[i].txt + ' se cruza con ' + tramos[j].txt);
      }
    }
    return avisos;
  }

  /* ---------- navegación ---------- */
  var TITULOS = {
    login: 'Iniciar sesión', p1: 'Nuevo checklist', p2: 'Observaciones y horas', p3: 'Firma',
    p4: 'Confirmación', lista: 'Checklists', ver: 'Detalle del checklist', catalogo: 'Catálogo de equipos',
    resumen: 'Resumen de horas hombre', clave: 'Cambiar contraseña'
  };
  // Pantallas de cada rol (solo para orientar: los permisos reales los revisa el servidor)
  var DE_SUPERVISOR = ['p1', 'p2', 'p3', 'p4', 'lista', 'ver', 'clave'];
  var DE_PROGRAMADOR = ['lista', 'ver', 'catalogo', 'resumen', 'clave'];
  var DE_OTROS = ['lista', 'ver', 'resumen', 'clave'];

  function partes() { return (location.hash || '').replace(/^#\/?/, '').split('/'); }
  function ruta() { var r = partes()[0]; return TITULOS[r] ? r : ''; }
  function go(r) {
    if (location.hash === '#/' + r) { render(); } else { location.hash = '#/' + r; }
  }

  function barra(volverTxt, volverRuta) {
    return '<header class="topbar">' +
      '<button type="button" class="back" data-go="' + volverRuta + '" aria-label="' + esc(volverTxt) + '">‹ ' + esc(volverTxt) + '</button>' +
      '<span class="marca">ReporteMtto</span></header>';
  }

  function pintarSesion() {
    var el = ctl('sesion-bar');
    if (!S.sesion) { el.hidden = true; el.innerHTML = ''; return; }
    var u = U(), r = ruta();
    function enlace(dest, txt) { return '<a href="#/' + dest + '"' + (r === dest ? ' aria-current="page"' : '') + '>' + txt + '</a>'; }
    el.hidden = false;
    el.innerHTML =
      '<span class="sesion-quien"><strong>' + esc(u.nombre) + '</strong> · ' + esc(u.cargo) + '</span>' +
      '<nav class="sesion-nav" aria-label="Menú">' +
        (esSupervisor() ? enlace('p1', 'Nuevo checklist') + enlace('lista', 'Mis checklists')
          : enlace('lista', 'Bandeja') + enlace('resumen', 'Resumen HH') + (esProgramador() ? enlace('catalogo', 'Catálogo') : '')) +
        enlace('clave', 'Contraseña') +
        '<button type="button" class="btn-link" id="salir">Salir</button>' +
      '</nav>';
    ctl('salir').onclick = function () {
      toast('Sesión cerrada.');
      irALogin('');
    };
  }

  function render() {
    cerrarDocumento();
    var r = ruta();
    if (!S.sesion) { r = 'login'; if (location.hash !== '#/login') location.replace('#/login'); }
    else {
      var permitidas = esSupervisor() ? DE_SUPERVISOR : (esProgramador() ? DE_PROGRAMADOR : DE_OTROS);
      if (!r || r === 'login' || permitidas.indexOf(r) < 0) { r = inicio(); location.replace('#/' + r); }
      if (r === 'p2' && !S.draft.p1Ok) { r = 'p1'; location.replace('#/p1'); }
      if (r === 'p3' && !S.draft.p2Ok) { r = S.draft.p1Ok ? 'p2' : 'p1'; location.replace('#/' + r); }
      if (r === 'p4' && !S.last) { r = 'p1'; location.replace('#/p1'); }
    }
    pintarSesion();
    ({ login: vistaLogin, p1: vistaP1, p2: vistaP2, p3: vistaP3, p4: vistaP4, lista: vistaLista, ver: vistaVer, catalogo: vistaCatalogo,
       resumen: vistaResumen, clave: vistaClave })[r]();
    document.title = TITULOS[r] + ' · ReporteMtto';
    app.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    reengancharIr();
    if (r === 'lista' || (r === 'resumen' && S.lista.estado !== 'ok')) cargarLista();
    if (r === 'ver') cargarDetalle();
    if (r === 'catalogo') cargarCatalogoVista();
    if (r === 'p2') cargarMios().then(function () { if (ruta() === 'p2') refrescarHorasP2(); });
  }

  function reengancharIr() {
    $$('[data-go]').forEach(function (b) {
      b.onclick = function () { go(b.getAttribute('data-go')); };
    });
  }

  /* ---------- Inicio de sesión ---------- */
  function vistaLogin() {
    app.innerHTML =
      '<header class="topbar"><span class="marca">ReporteMtto</span></header>' +
      '<form class="screen" id="f-login" novalidate>' +
        '<div><p class="paso">Bienvenido</p><h1>Iniciar sesión</h1></div>' +
        '<p class="ayuda">Entra con la cuenta que te entregó el administrador. Sin sesión no se puede ver ni enviar nada.</p>' +
        (S.avisoLogin ? '<div class="banner-error" role="alert"><strong>' + esc(S.avisoLogin) + '</strong></div>' : '') +
        '<div class="campo"><label for="email">Usuario o correo *</label>' +
          '<input type="text" id="email" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="120" aria-describedby="ayuda-email err-email" value="' + esc(S.emailLogin) + '">' +
          '<p class="ayuda" id="ayuda-email">Por ejemplo «jperez», o tu correo completo.</p>' + campoErr('email') + '</div>' +
        '<div class="campo"><label for="password">Contraseña *</label>' +
          '<input type="password" id="password" autocomplete="current-password" maxlength="128" aria-describedby="err-password">' + campoErr('password') + '</div>' +
        '<p class="err" id="err-login" role="alert"></p>' +
        '<div class="acciones"><button type="submit" class="btn-primario" id="entrar">Entrar</button></div>' +
      '</form>';
    limpiarErroresAlEscribir($('#f-login'));
    $('#f-login').addEventListener('submit', function (e) {
      e.preventDefault();
      if (S.ocupado) return;
      var email = $('#email').value.trim(), pass = $('#password').value;
      S.emailLogin = email;
      var errs = {};
      if (!email) errs.email = 'Escribe tu usuario o tu correo.';
      else if (email.indexOf('@') >= 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = 'El correo no es válido. Revisa que tenga @ y un dominio, por ejemplo nombre@empresa.cl.';
      else if (email.indexOf('@') < 0 && !/^[A-Za-z0-9._-]{2,60}$/.test(email)) errs.email = 'El usuario va sin espacios ni tildes, por ejemplo «jperez».';
      if (!pass) errs.password = 'Escribe tu contraseña.';
      $('#err-login').textContent = '';
      if (aplicarErrores(['email', 'password'], errs)) return;
      if (!S.senal) { $('#err-login').textContent = '⚠ No hay señal. Para iniciar sesión necesitas conexión.'; return; }
      S.ocupado = true;
      var b = $('#entrar'); b.disabled = true; b.textContent = 'Entrando…'; b.setAttribute('aria-busy', 'true');
      // Un usuario sin @ (por ejemplo «jperez») es la cuenta jperez@example.com: así las cuentas no necesitan un correo real.
      var correo = email.indexOf('@') >= 0 ? email : email.toLowerCase() + '@' + DOMINIO_USUARIOS;
      pedir('POST', '/api/sesion', { email: correo, password: pass }).then(function (r) {
        S.ocupado = false;
        if (r.ok && r.datos.access_token) {
          guardarSesion(r.datos); S.avisoLogin = ''; cargarPendientes();
          S.draft = nuevoBorrador();
          toast('Hola, ' + U().nombre + '.');
          cargarCatalogo().then(refrescarP1SiVacio);
          go(inicio());
          if (S.senal && S.pendientes.length) reenviarPendientes();
          return;
        }
        b.disabled = false; b.textContent = 'Entrar'; b.removeAttribute('aria-busy');
        $('#err-login').textContent = '⚠ ' + mensajeDe(r, 'No pudimos iniciar sesión. Revisa el correo y la contraseña.');
        $('#password').focus();
      });
    });
  }

  /* ---------- helpers de formulario ---------- */
  function opciones(lista, actual, otro, textoVacio) {
    var h = '<option value="">' + esc(textoVacio || 'Elige una opción') + '</option>';
    lista.forEach(function (o) {
      h += '<option value="' + esc(o) + '"' + (o === actual ? ' selected' : '') + '>' + esc(o) + '</option>';
    });
    if (otro) h += '<option value="__otro"' + (actual === '__otro' ? ' selected' : '') + '>Otro (escribir)</option>';
    return h;
  }
  function campoErr(id) { return '<p class="err" id="err-' + id + '" role="alert"></p>'; }

  function mostrarErr(errId, msg, input) {
    var el = document.getElementById(errId);
    if (el) el.textContent = msg ? '⚠ ' + msg : '';
    if (input) {
      if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
    }
  }
  function aplicarErrores(ids, errs, foco) {
    var primero = null;
    ids.forEach(function (id) {
      var input = document.getElementById((foco && foco[id]) || id);
      mostrarErr('err-' + id, errs[id] || '', input);
      if (errs[id] && !primero) primero = input;
    });
    if (primero) { primero.focus(); return true; }
    return false;
  }

  // Al corregir un campo, su mensaje de error desaparece
  function limpiarErroresAlEscribir(form) {
    var mapa = { areaOtra: 'area', equipoOtro: 'equipo', subOtro: 'sub' };
    ['input', 'change'].forEach(function (ev) {
      form.addEventListener(ev, function (e) {
        var id = e.target.id;
        if (!id) return;
        var clave = mapa[id] || id;
        var el = document.getElementById('err-' + clave);
        if (el && el.textContent) mostrarErr('err-' + clave, '', document.getElementById(clave));
        e.target.removeAttribute('aria-invalid');
      });
    });
  }

  /* ---------- P1 · Nuevo checklist: área, fecha, turno y actividades ---------- */
  function resumenAct(a, i, d) {
    var f = actFinal(a);
    return '<li class="act-resumen">' +
      '<div><strong>Actividad ' + (i + 1) + '</strong> · ' + esc(f.inicio) + ' a ' + esc(f.termino) + ' (' + fmtHM(duracion(f.inicio, f.termino)) + ')' +
      '<br>' + esc(f.equipo) + ' · ' + esc(f.sub) + (f.n_ot ? ' · OT ' + esc(f.n_ot) : '') +
      '<br><span class="ayuda">' + esc(f.detalle.length > 90 ? f.detalle.slice(0, 90) + '…' : f.detalle) + '</span></div>' +
      '<div class="act-botones">' +
        '<button type="button" class="btn-sec" data-editar="' + i + '" aria-label="Editar la actividad ' + (i + 1) + '">Editar</button>' +
        (d.acts.length > 1 ? '<button type="button" class="btn-sec peligro" data-quitar="' + i + '" aria-label="Quitar la actividad ' + (i + 1) + '">Quitar</button>' : '') +
      '</div></li>';
  }

  function formAct(a, i, d) {
    var area = areaFinal(d);
    var listaEq = (d.area && d.area !== '__otro') ? equiposCat(area) : [];
    var sinListaEq = d.area && listaEq.length === 0;
    var eq = a.equipo === '__otro' ? '' : a.equipo;
    var listaSub = (eq && d.area !== '__otro') ? subsCat(area, eq) : [];
    var subTexto = !listaSub.length;   // sin lista de sub equipos: se escribe
    return '<fieldset class="act-form" id="act-abierta">' +
      '<legend>Actividad ' + (i + 1) + (d.acts.length > 1 ? ' de ' + d.acts.length : '') + '</legend>' +

      // Área sin equipos en el catálogo (ej. Superficie): no se muestra la lista, solo el campo para escribir
      // dónde fue el trabajo, con su ayuda arriba (hallazgo H1 de la validación, Participante 5).
      (sinListaEq
        ? '<div class="campo campo-destacado"><label for="equipoOtro">Ubicación o equipo *</label>' +
          '<p class="ayuda" id="ayuda-ubic">«' + esc(areaFinal(d)) + '» no tiene equipos en la lista: escribe dónde fue el trabajo, por ejemplo «Camino de acceso a chancado».</p>' +
          '<select id="equipo" hidden>' + opciones(listaEq, a.equipo, true) + '</select>' +
          '<div id="wrap-equipoOtro"><input type="text" id="equipoOtro" maxlength="80" aria-describedby="ayuda-ubic err-equipo" placeholder="Escribe la ubicación o el equipo" value="' + esc(a.equipoOtro) + '"></div>' +
          campoErr('equipo') + '</div>'
        : '<div class="campo"><label for="equipo">Equipo *</label>' +
          '<select id="equipo" aria-describedby="err-equipo"' + (d.area ? '' : ' disabled') + '>' +
            (d.area ? opciones(listaEq, a.equipo, true) : '<option value="">Primero elige el área</option>') + '</select>' +
          '<div class="campo" id="wrap-equipoOtro"' + (a.equipo === '__otro' ? '' : ' hidden') + '><label for="equipoOtro">Nombre del equipo *</label>' +
          '<p class="ayuda" id="ayuda-equipoOtro">No está en la lista: escríbelo aquí.</p>' +
          '<input type="text" id="equipoOtro" maxlength="80" aria-describedby="ayuda-equipoOtro" placeholder="Ej: Correa Nueva" value="' + esc(a.equipoOtro) + '"></div>' +
          campoErr('equipo') + '</div>') +

      '<div class="campo"><label for="' + (subTexto ? 'subOtro' : 'sub') + '">Equipo de la actividad (sub equipo) *</label>' +
        (subTexto
          ? '<p class="ayuda" id="ayuda-sub">' + (sinListaEq ? 'Escribe qué equipo o parte se intervino, por ejemplo «Bomba de agua».'
                : (a.equipo ? 'Este equipo no tiene sub equipos en la lista: escribe qué parte se intervino, por ejemplo «Polea de cola».' : 'Primero elige el equipo.')) + '</p>' +
            '<input type="text" id="subOtro" maxlength="120" aria-describedby="ayuda-sub err-sub" placeholder="Ej: Polea de cola" value="' + esc(a.sub === '__otro' ? a.subOtro : (a.sub || a.subOtro)) + '">'
          : '<select id="sub" aria-describedby="err-sub">' + opciones(listaSub, a.sub, true) + '</select>' +
            '<div class="campo" id="wrap-subOtro"' + (a.sub === '__otro' ? '' : ' hidden') + '><label for="subOtro">Nombre del sub equipo *</label>' +
            '<p class="ayuda" id="ayuda-subOtro">No está en la lista: escríbelo aquí.</p>' +
            '<input type="text" id="subOtro" maxlength="120" aria-describedby="ayuda-subOtro" placeholder="Ej: Polea de cola" value="' + esc(a.subOtro) + '"></div>') +
        campoErr('sub') + '</div>' +

      '<div class="campo"><label for="detalle">Detalle realizado *</label>' +
        '<textarea id="detalle" maxlength="2000" aria-describedby="ayuda-det err-detalle" placeholder="Escribe o pega aquí lo que se hizo">' + esc(a.detalle) + '</textarea>' +
        '<p class="ayuda" id="ayuda-det">Puedes pegar el reporte que ya tienes escrito en WhatsApp o en las notas del teléfono: mantén el dedo sobre el texto, «Copiar», y aquí «Pegar».</p>' + campoErr('detalle') + '</div>' +

      '<div class="campo"><label for="inicio">Hora inicio *</label>' +
        '<div class="fila"><input type="text" inputmode="numeric" maxlength="5" autocomplete="off" class="hora" id="inicio" placeholder="HH:MM" aria-describedby="ayuda-hora err-inicio" value="' + esc(a.inicio) + '">' +
        '<button type="button" class="btn-sec" data-ahora="inicio">Ahora</button></div>' + campoErr('inicio') + '</div>' +

      '<div class="campo"><label for="termino">Hora término *</label>' +
        '<div class="fila"><input type="text" inputmode="numeric" maxlength="5" autocomplete="off" class="hora" id="termino" placeholder="HH:MM" aria-describedby="ayuda-hora err-termino" value="' + esc(a.termino) + '">' +
        '<button type="button" class="btn-sec" data-ahora="termino">Ahora</button></div>' + campoErr('termino') +
        '<p class="ayuda" id="ayuda-hora">Horas de 0 a 23, por ejemplo 14:00 o 22:40. Puedes escribir solo los números: 1400.</p></div>' +

      '<div class="campo"><label for="n_ot">N° OT SAP <span class="opc">(opcional)</span></label>' +
        '<p class="ayuda" id="ayuda-ot">¿No lo tienes a mano? Déjalo vacío: el programador lo completa después.</p>' +
        '<input type="text" inputmode="numeric" id="n_ot" aria-describedby="ayuda-ot err-n_ot" placeholder="Ej: 111254880" value="' + esc(a.n_ot) + '">' +
        campoErr('n_ot') + '</div>' +
      '</fieldset>';
  }

  function vistaP1() {
    var d = S.draft;
    // Mientras nadie haya tocado la fecha ni el turno, siguen a la hora actual (un borrador abierto antes de las
    // 20:00 y llenado de madrugada queda en el turno noche que corresponde).
    if (d.fechaAuto && !d.p1Ok) { d.fecha = fechaTurnoAhora(); d.turno = turnoAhora(); }
    var areas = areasCat();
    var resumenes = '';
    d.acts.forEach(function (a, i) { if (i !== d.abierta) resumenes += resumenAct(a, i, d); });
    app.innerHTML =
      '<header class="topbar">' +
        '<button type="button" class="back" id="cancelar">‹ Cancelar</button>' +
        '<span class="marca">ReporteMtto</span></header>' +
      '<form class="screen" id="f1" novalidate>' +
        '<div id="aviso-pend" role="status"></div>' +
        '<div><p class="paso">Paso 1 de 3</p><h1>Nuevo checklist</h1></div>' +
        '<p class="ayuda">Son los mismos recuadros de la hoja del check list: el turno, un área y las actividades que hiciste en ella. Los campos con * son obligatorios.</p>' +

        '<div class="fila-2">' +
          '<div class="campo"><label for="fecha">Fecha del turno *</label>' +
            '<input type="date" id="fecha" value="' + esc(d.fecha) + '"></div>' +
          '<div class="campo"><label for="turno">Turno *</label>' +
            '<select id="turno"><option value="día"' + (d.turno === 'día' ? ' selected' : '') + '>Día</option>' +
            '<option value="noche"' + (d.turno === 'noche' ? ' selected' : '') + '>Noche</option></select></div>' +
        '</div>' +
        '<p class="ayuda">Fecha y turno vienen preseleccionados según la hora del teléfono. <strong>El turno noche lleva la fecha del día en que empezó</strong> ' +
          '(el que empieza el 30 a las 20:00 es del 30, aunque lo envíes el 31 de madrugada). Cámbialos si reportas otro turno.</p>' +
        '<div id="aviso-fecha" role="status"></div>' +

        '<div class="campo"><label for="area">Área *</label>' +
          '<select id="area" aria-describedby="err-area">' + opciones(areas, d.area, true) + '</select>' +
          '<div class="campo" id="wrap-areaOtra"' + (d.area === '__otro' ? '' : ' hidden') + '><label for="areaOtra">Nombre del área *</label>' +
          '<p class="ayuda" id="ayuda-areaOtra">No está en la lista: escríbela aquí.</p>' +
          '<input type="text" id="areaOtra" maxlength="80" aria-describedby="ayuda-areaOtra" placeholder="Ej: Taller" value="' + esc(d.areaOtra) + '"></div>' +
          campoErr('area') + '</div>' +

        '<h2 class="sub-titulo">Actividades en esta área</h2>' +
        (resumenes ? '<ul class="lista act-lista">' + resumenes + '</ul>' : '') +
        formAct(d.acts[d.abierta], d.abierta, d) +
        '<p class="err" id="err-acts" role="alert"></p>' +
        (d.acts.length < MAX_ACT
          ? '<button type="button" class="btn-sec" id="otra-act">+ Añadir otra actividad en esta área</button>'
          : '<p class="ayuda">Llegaste al máximo de ' + MAX_ACT + ' actividades: envía las demás en otro checklist.</p>') +

        '<div class="acciones"><button type="submit" class="btn-primario">Siguiente</button></div>' +
        '<p class="ayuda centro aviso-avance">Todavía no se envía nada: puedes volver atrás y corregir. Se envía recién al tocar «Guardar y enviar».</p>' +
      '</form>';

    var a = d.acts[d.abierta];
    function avisoFecha() {
      var f = $('#fecha').value, t = $('#turno').value, el = $('#aviso-fecha'), msg = '';
      var ft = fechaTurnoAhora(), sig = new Date(ft + 'T12:00:00'); sig.setDate(sig.getDate() + 1);
      if (f && f > ft && !(f === isoFecha(sig) && t === 'día' && turnoAhora() === 'noche' && new Date().getHours() >= 6)) {
        msg = 'Esa fecha es posterior al turno actual (' + fmtFecha(ft) + ' ' + turnoAhora() + '). Revisa que sea la fecha del turno en que se hizo el trabajo.';
      }
      el.innerHTML = msg ? '<div class="banner-error"><strong>⚠ Revisa la fecha</strong><p>' + esc(msg) + '</p></div>' : '';
    }
    ['fecha', 'turno'].forEach(function (k) {
      $('#' + k).addEventListener('change', function () { d.fechaAuto = false; avisoFecha(); });
    });
    avisoFecha();
    function guardar() {
      d.area = $('#area').value;
      d.areaOtra = $('#areaOtra').value;
      d.fecha = $('#fecha').value || d.fecha;
      d.turno = $('#turno').value;
      a.equipo = $('#equipo').value;
      a.equipoOtro = $('#equipoOtro').value;
      var selSub = $('#sub');
      if (selSub) { a.sub = selSub.value; a.subOtro = $('#subOtro').value; }
      else { a.sub = '__otro'; a.subOtro = $('#subOtro').value; }
      a.detalle = $('#detalle').value;
      a.inicio = normalizarHora($('#inicio').value);
      a.termino = normalizarHora($('#termino').value);
      a.n_ot = $('#n_ot').value.trim();
    }
    function redibujar(foco) { vistaP1(); reengancharIr(); if (foco && document.getElementById(foco)) document.getElementById(foco).focus(); }

    $('#area').addEventListener('change', function () {
      guardar();
      // Al cambiar el área, los equipos elegidos ya no corresponden: se vuelven a elegir.
      var habiaEquipos = d.acts.some(function (x) { return x.equipo; });
      d.acts.forEach(function (x) { x.equipo = ''; x.equipoOtro = ''; x.sub = ''; x.subOtro = ''; });
      var lista = (d.area && d.area !== '__otro') ? equiposCat(areaFinal(d)) : [];
      if (d.area && lista.length === 0) d.acts.forEach(function (x) { x.equipo = '__otro'; });
      if (habiaEquipos) toast('Cambiaste el área: elige de nuevo el equipo de cada actividad.');
      redibujar(d.area === '__otro' ? 'areaOtra' : (d.area && lista.length === 0 ? 'equipoOtro' : 'equipo'));
    });
    $('#equipo').addEventListener('change', function () {
      guardar(); a.sub = ''; a.subOtro = '';
      redibujar(a.equipo === '__otro' ? 'equipoOtro' : null);
      if (a.equipo && a.equipo !== '__otro') { var s = document.getElementById('sub') || document.getElementById('subOtro'); if (s) s.focus(); }
    });
    var selSub = $('#sub');
    if (selSub) selSub.addEventListener('change', function () {
      guardar(); $('#wrap-subOtro').hidden = (a.sub !== '__otro');
      if (a.sub === '__otro') $('#subOtro').focus();
    });
    $$('input.hora').forEach(function (inp) {
      inp.addEventListener('input', function () {
        var d2 = inp.value.replace(/\D/g, '').slice(0, 4);
        if (d2.length >= 3) inp.value = d2.slice(0, d2.length - 2) + ':' + d2.slice(-2);   // 1400 → 14:00 al escribir
      });
      inp.addEventListener('blur', function () { inp.value = normalizarHora(inp.value); guardar(); });
    });
    $$('[data-ahora]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-ahora');
        $('#' + id).value = horaAhora(); guardar();
        mostrarErr('err-' + id, '', $('#' + id));
      });
    });
    $$('[data-editar]').forEach(function (b) {
      b.addEventListener('click', function () {
        guardar();
        var errs = validarAct(a, d);
        if (Object.keys(errs).length) { mostrarErroresAct(errs); $('#err-acts').textContent = '⚠ Termina o corrige la actividad abierta antes de editar otra.'; return; }
        d.abierta = parseInt(b.getAttribute('data-editar'), 10); redibujar('equipo');
      });
    });
    $$('[data-quitar]').forEach(function (b) {
      b.addEventListener('click', function () {
        guardar();
        var i = parseInt(b.getAttribute('data-quitar'), 10);
        abrirDialogo(
          '<h2 id="doc-title">¿Quitar la actividad ' + (i + 1) + '?</h2>' +
          '<p>Se borrará lo que escribiste en esa actividad.</p>' +
          '<div class="acciones"><button type="button" class="btn-primario" id="dlg-si">Quitar</button>' +
          '<button type="button" class="btn-sec" id="dlg-no">Cancelar</button></div>');
        $('#dlg-si', dlg).addEventListener('click', function () {
          d.acts.splice(i, 1);
          if (d.abierta > i) d.abierta--;
          if (d.abierta >= d.acts.length) d.abierta = d.acts.length - 1;
          dlg.close(); toast('Actividad quitada.'); redibujar();
        });
        $('#dlg-no', dlg).addEventListener('click', function () { dlg.close(); });
      });
    });
    var bOtra = $('#otra-act');
    if (bOtra) bOtra.addEventListener('click', function () {
      guardar();
      var errs = validarCabecera(d);
      var ea = validarAct(a, d);
      Object.keys(ea).forEach(function (k) { errs[k] = ea[k]; });
      if (mostrarErroresAct(errs)) return;
      // La siguiente actividad parte cuando terminó la anterior (se puede corregir).
      var ultimo = d.acts[d.acts.length - 1].termino;
      d.acts.push(nuevaAct(ultimo));
      var prev = actFinal(a);
      var nueva = d.acts[d.acts.length - 1];
      nueva.equipo = a.equipo; nueva.equipoOtro = a.equipoOtro;   // suele ser el mismo equipo: se puede cambiar
      d.abierta = d.acts.length - 1;
      toast('Actividad ' + d.acts.length + ': parte a las ' + (ultimo || '—') + ', cuando terminó la anterior (' + prev.sub + ').');
      redibujar();
      var s = document.getElementById('sub') || document.getElementById('subOtro'); if (s) s.focus();
    });
    $('#cancelar').addEventListener('click', function () {
      guardar();
      var hayDatos = d.area || d.acts.length > 1 || a.equipo || a.detalle || a.inicio || a.termino || a.n_ot;
      if (!hayDatos) { toast('No hay nada que descartar.'); return; }
      abrirDialogo(
        '<h2 id="doc-title">¿Descartar el checklist?</h2>' +
        '<p>Se borrará lo que escribiste en este checklist (' + d.acts.length + (d.acts.length === 1 ? ' actividad' : ' actividades') + ').</p>' +
        '<div class="acciones">' +
          '<button type="button" class="btn-primario" id="dlg-si">Descartar</button>' +
          '<button type="button" class="btn-sec" id="dlg-no">Seguir editando</button></div>');
      $('#dlg-si', dlg).addEventListener('click', function () {
        S.draft = nuevoBorrador(); dlg.close(); toast('Checklist descartado.'); vistaP1(); reengancharIr();
      });
      $('#dlg-no', dlg).addEventListener('click', function () { dlg.close(); });
    });

    limpiarErroresAlEscribir($('#f1'));
    pintarAvisoPendientes();
    $('#f1').addEventListener('submit', function (e) {
      e.preventDefault(); guardar();
      var errs = validarCabecera(d);
      var ea = validarAct(a, d);
      Object.keys(ea).forEach(function (k) { errs[k] = ea[k]; });
      if (mostrarErroresAct(errs)) return;
      // Las demás actividades se revisaron al cerrarlas; si alguna quedó mal (por ejemplo, al cambiar el área), se abre.
      for (var i = 0; i < d.acts.length; i++) {
        if (Object.keys(validarAct(d.acts[i], d)).length) {
          d.abierta = i; redibujar();
          $('#err-acts').textContent = '⚠ Revisa la actividad ' + (i + 1) + ': le falta un dato.';
          mostrarErroresAct(validarAct(d.acts[i], d));
          return;
        }
      }
      d.p1Ok = true;
      go('p2');
    });
  }

  function validarCabecera(d) {
    var errs = {};
    if (!d.area) errs.area = 'Elige el área del trabajo.';
    else if (d.area === '__otro' && !d.areaOtra.trim()) errs.area = 'Escribe el nombre del área.';
    return errs;
  }
  function validarAct(a, d) {
    var errs = {};
    if (!a.equipo) errs.equipo = d.area ? 'Elige el equipo de la lista, o «Otro (escribir)» si no aparece.' : 'Primero elige el área, y después el equipo.';
    else if (a.equipo === '__otro' && !a.equipoOtro.trim()) errs.equipo = (d.area && d.area !== '__otro' && equiposCat(areaFinal(d)).length === 0)
      ? 'Escribe dónde fue el trabajo: la ubicación o el equipo.' : 'Escribe el nombre del equipo.';
    var sub = a.sub === '__otro' ? a.subOtro.trim() : a.sub;
    if (!sub) errs.sub = a.sub === '' ? 'Elige el sub equipo de la lista, o «Otro (escribir)» si no aparece.' : 'Escribe el equipo de la actividad, por ejemplo «Polea de cola».';
    if (!a.detalle.trim()) errs.detalle = 'Escribe lo que se hizo en la actividad, o pega tu reporte.';
    if (!a.inicio) errs.inicio = 'Toca «Ahora» o escribe la hora de inicio, por ejemplo 20:15.';
    else if (!HORA_OK.test(a.inicio)) errs.inicio = 'La hora va en formato de 24 horas, de 00:00 a 23:59. Por ejemplo 14:00.';
    if (!a.termino) errs.termino = 'Toca «Ahora» o escribe la hora de término, por ejemplo 22:40.';
    else if (!HORA_OK.test(a.termino)) errs.termino = 'La hora va en formato de 24 horas, de 00:00 a 23:59. Por ejemplo 14:00.';
    else if (a.inicio && a.inicio === a.termino) errs.termino = 'La hora de término no puede ser igual a la de inicio. Corrígela.';
    if (a.n_ot && !/^\d{9}$/.test(a.n_ot)) errs.n_ot = 'El N° de OT tiene 9 dígitos, por ejemplo 111254880. Corrígelo o déjalo vacío.';
    return errs;
  }
  function mostrarErroresAct(errs) {
    var foco = {};
    if (errs.area && S.draft.area === '__otro') foco.area = 'areaOtra';
    var a = S.draft.acts[S.draft.abierta];
    if (errs.equipo && a.equipo === '__otro') foco.equipo = 'equipoOtro';
    if (errs.sub && (a.sub === '__otro' || !document.getElementById('sub'))) foco.sub = 'subOtro';
    return aplicarErrores(['area', 'equipo', 'sub', 'detalle', 'inicio', 'termino', 'n_ot'], errs, foco);
  }

  /* ---------- P2 · Observaciones y horas ---------- */
  function vistaP2() {
    var d = S.draft;
    var acts = d.acts.map(actFinal);
    var dur = durActs(acts);
    app.innerHTML =
      barra('Volver', 'p1') +
      '<form class="screen" id="f2" novalidate>' +
        '<div><p class="paso">Paso 2 de 3</p><h1>Observaciones y horas</h1></div>' +
        '<p class="ayuda">' + esc(areaFinal(d)) + ' · ' + acts.length + (acts.length === 1 ? ' actividad' : ' actividades') + ' · ' + esc(equiposUnicos(acts).join(', ')) + '</p>' +

        '<div class="campo"><label for="obs">Observaciones detectadas durante recepción de actividades <span class="opc">(opcional)</span></label>' +
          '<textarea id="obs" maxlength="2000" aria-describedby="ayuda-obs" placeholder="Escribe o pega aquí lo que se detectó">' + esc(d.obs) + '</textarea>' +
          '<p class="ayuda" id="ayuda-obs">Si necesitas indicar el N° SAP de un repuesto, anótalo aquí.</p></div>' +

        '<div class="tarjeta" aria-live="polite"><span>Duración de las actividades (calculada)</span>' +
          '<span class="cifra" id="dur">' + fmtHM(dur) + '</span></div>' +

        '<div class="fila-2">' +
          '<div class="campo"><label for="min_traslado">Tiempo traslado (min)</label>' +
            '<input type="text" inputmode="numeric" id="min_traslado" aria-describedby="err-min_traslado" value="' + esc(d.min_traslado) + '">' + campoErr('min_traslado') + '</div>' +
          '<div class="campo"><label for="min_espera_bloqueo">Tiempo espera bloqueo (min)</label>' +
            '<input type="text" inputmode="numeric" id="min_espera_bloqueo" aria-describedby="err-min_espera_bloqueo" value="' + esc(d.min_espera_bloqueo) + '">' + campoErr('min_espera_bloqueo') + '</div>' +
        '</div>' +

        '<div class="campo"><span class="etiqueta" id="lbl-trab">N° trabajadores *</span>' +
          '<div class="stepper" role="group" aria-labelledby="lbl-trab">' +
            '<button type="button" id="menos" aria-label="Menos un trabajador">−</button>' +
            '<output id="n_trab" aria-live="polite">' + esc(d.n_trabajadores) + '</output>' +
            '<button type="button" id="mas" aria-label="Más un trabajador">+</button></div></div>' +

        '<div class="tarjeta" aria-live="polite"><span>Horas hombre (calculadas)</span><span class="cifra" id="hh">' + fmt(hhBorrador(d)) + '</span></div>' +

        '<div id="horas-p2"></div>' +
        '<div id="cruces-p2"></div>' +

        '<div class="acciones"><button type="submit" class="btn-primario">Firmar</button></div>' +
        '<p class="ayuda centro aviso-avance">Todavía no se envía nada: puedes volver atrás y corregir. Se envía recién al tocar «Guardar y enviar».</p>' +
      '</form>';

    function leer() {
      d.obs = $('#obs').value;
      d.min_traslado = $('#min_traslado').value.trim();
      d.min_espera_bloqueo = $('#min_espera_bloqueo').value.trim();
    }
    function refrescar() {
      leer();
      $('#hh').textContent = fmt(hhBorrador(d));
      $('#n_trab').textContent = d.n_trabajadores;
      refrescarHorasP2();
    }
    $$('#f2 input, #f2 textarea').forEach(function (i) { i.addEventListener('input', refrescar); });
    $('#menos').addEventListener('click', function () { d.n_trabajadores = Math.max(1, d.n_trabajadores - 1); refrescar(); });
    $('#mas').addEventListener('click', function () { d.n_trabajadores = Math.min(50, d.n_trabajadores + 1); refrescar(); });
    refrescarHorasP2();

    limpiarErroresAlEscribir($('#f2'));
    $('#f2').addEventListener('submit', function (e) {
      e.preventDefault(); leer();
      var errs = {};
      if (!esEntero(d.min_traslado) || parseInt(d.min_traslado, 10) > 600) errs.min_traslado = 'Escribe los minutos como número entre 0 y 600, por ejemplo 70. Si no hubo, deja 0.';
      if (!esEntero(d.min_espera_bloqueo) || parseInt(d.min_espera_bloqueo, 10) > 600) errs.min_espera_bloqueo = 'Escribe los minutos como número entre 0 y 600, por ejemplo 35. Si no hubo, deja 0.';
      if (aplicarErrores(['min_traslado', 'min_espera_bloqueo'], errs)) return;
      d.p2Ok = true;
      S.firmado = false;
      go('p3');
    });
  }
  function refrescarHorasP2() {
    var d = S.draft, cont = document.getElementById('horas-p2');
    if (!cont) return;
    var acts = d.acts.map(actFinal);
    var total = minutosTurno(d.fecha, d.turno, acts, minutosDe(d.min_espera_bloqueo));
    cont.innerHTML = tarjetaHoras(d.fecha, d.turno, total, 'Con este checklist llevas');
    var av = cruces(d), cc = document.getElementById('cruces-p2');
    if (cc) cc.innerHTML = av.length
      ? '<div class="banner-error" role="status"><strong>⚠ Horarios que se cruzan</strong>' +
          '<p>Como capataz tienes una sola cuadrilla. Revisa las horas:</p><ul>' +
          av.map(function (t) { return '<li>' + esc(t.charAt(0).toUpperCase() + t.slice(1)) + '.</li>'; }).join('') +
          '</ul><p class="ayuda">Puedes enviar igual si es correcto (por ejemplo, un reemplazo).</p></div>'
      : '';
  }

  /* ---------- P3 · Firma ---------- */
  function vistaP3() {
    app.innerHTML =
      barra('Volver', 'p2') +
      '<div class="screen">' +
        '<div><p class="paso">Paso 3 de 3</p><h1>Firma</h1></div>' +
        '<div class="tarjeta"><span class="etiqueta">Quien entrega</span>' +
          '<p>Nombre: <strong>' + esc(U().nombre) + '</strong></p>' +
          '<p>Cargo: <strong>' + esc(U().cargo) + '</strong></p>' +
          '<p>Empresa: <strong>' + esc(U().empresa) + '</strong></p></div>' +
        '<div class="campo"><span class="etiqueta" id="lbl-firma">Firma con el dedo dentro del recuadro *</span>' +
          '<div class="firma-wrap" id="firma-wrap"><canvas id="firma" role="img" aria-labelledby="lbl-firma"></canvas><div class="firma-guia"></div></div>' +
          '<p class="err" id="err-firma" role="alert"></p>' +
          '<div><button type="button" class="btn-sec" id="limpiar">Limpiar</button></div>' +
        '</div>' +
        '<p class="ayuda">Tu firma queda guardada en el checklist y aparece en el documento. Quien recibe firma después, en el documento impreso.</p>' +
        '<div class="tarjeta"><strong>Revisa antes de enviar</strong>' +
          '<p class="ayuda">Mira la hoja tal como va a salir. Si algo está mal, ciérrala y corrige con «Volver». Una vez enviado, solo el programador puede corregirlo.</p>' +
          '<button type="button" class="btn-sec" id="previa">Ver cómo queda el documento</button></div>' +
        '<p class="err" id="err-servidor" role="alert"></p>' +
        '<div class="acciones"><button type="button" class="btn-primario" id="enviar">Guardar y enviar</button></div>' +
      '</div>';

    var cv = $('#firma');
    var ratio = window.devicePixelRatio || 1;
    var w = cv.clientWidth || 320, h = 224;
    cv.width = w * ratio; cv.height = h * ratio;
    var ctx = cv.getContext('2d');
    ctx.scale(ratio, ratio);
    ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#1537A0';   // tinta azul, como un lápiz pasta
    var dibujando = false;
    function pos(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    cv.addEventListener('pointerdown', function (e) {
      dibujando = true; cv.setPointerCapture(e.pointerId);
      var p = pos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + 0.1, p.y + 0.1); ctx.stroke();
      S.firmado = true; mostrarFirmaErr('');
    });
    cv.addEventListener('pointermove', function (e) {
      if (!dibujando) return; var p = pos(e); ctx.lineTo(p.x, p.y); ctx.stroke();
    });
    ['pointerup', 'pointercancel'].forEach(function (ev) {
      cv.addEventListener(ev, function () { dibujando = false; });
    });
    $('#limpiar').addEventListener('click', function () {
      ctx.clearRect(0, 0, w, h); S.firmado = false; toast('Firma borrada. Puedes firmar de nuevo.');
    });
    function mostrarFirmaErr(msg) {
      $('#err-firma').textContent = msg ? '⚠ ' + msg : '';
      $('#firma-wrap').setAttribute('data-error', msg ? 'true' : 'false');
    }
    // La firma se guarda como imagen PNG pequeña (unos 400 px de ancho) para que pese poco.
    // Se recorta al trazo (sin el espacio vacío del recuadro), así la firma sale grande en el documento.
    function firmaPng() {
      var ancho = 400, alto = Math.round(400 * h / w);
      var c2 = document.createElement('canvas'); c2.width = ancho; c2.height = alto;
      var x2 = c2.getContext('2d');
      x2.drawImage(cv, 0, 0, ancho, alto);
      var px = x2.getImageData(0, 0, ancho, alto).data, x0 = ancho, y0 = alto, x1 = -1, y1 = -1;
      for (var y = 0; y < alto; y++) {
        for (var x = 0; x < ancho; x++) {
          if (px[(y * ancho + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        }
      }
      if (x1 < 0) return c2.toDataURL('image/png');
      var m = 6; x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(ancho - 1, x1 + m); y1 = Math.min(alto - 1, y1 + m);
      var c3 = document.createElement('canvas'); c3.width = x1 - x0 + 1; c3.height = y1 - y0 + 1;
      c3.getContext('2d').drawImage(c2, x0, y0, c3.width, c3.height, 0, 0, c3.width, c3.height);
      return c3.toDataURL('image/png');
    }

    // El checklist tal como se enviará, armado desde el borrador.
    function armarRegistro(id) {
      var d = S.draft;
      return {
        id: id, area: areaFinal(d), acts: d.acts.map(actFinal),
        obs: d.obs.trim(), fecha: d.fecha, turno: d.turno,
        traslado: parseInt(d.min_traslado, 10), espera: parseInt(d.min_espera_bloqueo, 10),
        trab: d.n_trabajadores, hh: hhBorrador(d), cargo: U().cargo, estado: 'pendiente',
        idEnvio: d.idEnvio || nuevoIdEnvio(), firma: S.firmado ? firmaPng() : ''
      };
    }
    // Vista previa: la misma hoja del documento oficial, sin folio y sin botón de imprimir. No envía nada.
    $('#previa').addEventListener('click', function () {
      var v = regAVista(armarRegistro(null));
      v.previa = true;
      abrirDocumento(v);
    });

    $('#enviar').addEventListener('click', function () {
      if (S.enviando) return;
      if (!S.firmado) { mostrarFirmaErr('Falta tu firma. Dibújala con el dedo dentro del recuadro.'); return; }
      $('#err-servidor').textContent = '';
      S.enviando = true;
      var b = $('#enviar'); b.disabled = true; b.textContent = 'Enviando…'; b.setAttribute('aria-busy', 'true');
      var d = S.draft;
      var reg = armarRegistro(S.siguienteId++);
      try { localStorage.setItem('reportemtto.trab.' + U().id, String(d.n_trabajadores)); } catch (e) { /* sin almacenamiento */ }
      // Al terminar, el borrador se vacía y la confirmación reemplaza a la firma en el historial: si se vuelve
      // atrás (por ejemplo, desde la pantalla de impresión), no se llega a la firma y no se puede enviar de nuevo.
      function terminar() {
        S.last = reg; S.enviando = false; S.mios.estado = 'nada';
        S.draft = nuevoBorrador(); S.firmado = false;
        location.replace('#/p4');
      }

      if (!S.senal) {            // sin señal: el teléfono ni siquiera intenta enviar
        setTimeout(function () { agregarPendiente(reg); terminar(); }, 1200);
        return;
      }
      enviarAlServidor(reg).then(function (r) {
        if (r.ok) {              // el servidor lo guardó y devolvió un folio
          reg.estado = 'enviado'; reg.folio = r.datos.folio; reg.hh = r.datos.horas_hombre;
          terminar();
        } else if (r.status === 400 || r.status === 403) {   // rechazado por un dato o por el rol: no se guardó nada
          S.enviando = false; b.disabled = false; b.textContent = 'Guardar y enviar'; b.removeAttribute('aria-busy');
          $('#err-servidor').textContent = '⚠ ' + (r.datos.mensaje || 'El servidor no aceptó el checklist. Revisa los datos.') + ' Lo que escribiste sigue aquí.';
        } else if (r.status === 401) {   // la sesión expiró: se guarda en el teléfono y se envía al volver a entrar
          agregarPendiente(reg); S.enviando = false; S.draft = nuevoBorrador(); S.firmado = false;
          irALogin('Tu sesión expiró. El checklist quedó guardado en este teléfono y se enviará cuando vuelvas a entrar.');
        } else {                 // el sistema no responde: queda pendiente en el teléfono
          reg.aviso = 'No pudimos conectar con el servidor (no es un error tuyo).';
          agregarPendiente(reg); terminar();
        }
      });
    });
  }

  /* ---------- Aviso de checklists sin enviar (P1) ---------- */
  function pintarAvisoPendientes() {
    var cont = document.getElementById('aviso-pend');
    if (!cont) return;
    var n = S.pendientes.length;
    if (!n) { cont.innerHTML = ''; return; }
    cont.innerHTML =
      '<div class="banner-error"><strong>' + (n === 1 ? 'Tienes 1 checklist sin enviar' : 'Tienes ' + n + ' checklists sin enviar') + '</strong>' +
      '<p>' + (S.senal ? 'Hay señal: puedes enviarlo ahora.' : 'Está guardado en este teléfono y se enviará al recuperar señal.') + '</p>' +
      (S.senal ? '<button type="button" class="btn-sec" id="reenviar-ahora">' + (S.reenviando ? 'Enviando…' : 'Enviar ahora') + '</button>' : '') +
      '</div>';
    var b = document.getElementById('reenviar-ahora');
    if (b) b.addEventListener('click', function () { b.disabled = true; b.textContent = 'Enviando…'; reenviarPendientes(); });
  }

  /* ---------- Envío al servidor ---------- */
  function cargaUtil(c) {
    normalizarReg(c);
    var p = {
      area: c.area, fecha_turno: c.fecha, turno: c.turno,
      observaciones: c.obs, n_trabajadores: c.trab, min_traslado: c.traslado, min_espera_bloqueo: c.espera,
      id_envio: c.idEnvio, firma: c.firma || null,
      actividades: c.acts.map(function (a) {
        return { equipo: a.equipo, equipo_actividad: a.sub, detalle_realizado: a.detalle, hora_inicio: a.inicio, hora_termino: a.termino, n_ot: a.n_ot };
      })
    };
    if (S.pocInvalido) p.actividades[0].n_ot = '123';   // prueba: manda un dato que el formulario no dejaría pasar
    return p;
  }
  function enviarAlServidor(c) { return pedir('POST', '/api/checklists', cargaUtil(c)); }

  function reenviarPendientes() {
    if (S.reenviando || !S.sesion) return;
    S.reenviando = true;
    var lista = S.pendientes.slice(); S.pendientes = []; var enviados = 0, sinSesion = false;
    var refrescar = function () {
      var r = ruta();
      S.mios.estado = 'nada';
      if (r === 'lista') cargarLista();
      else if (r === 'p4') { vistaP4(); reengancharIr(); }
      else if (r === 'p1') pintarAvisoPendientes();
    };
    (function siguiente(i) {
      if (i >= lista.length) {
        S.reenviando = false;
        if (sinSesion) { irALogin('Tu sesión expiró. Tus checklists pendientes siguen guardados y se enviarán cuando vuelvas a entrar.'); return; }
        if (enviados) toast(enviados === 1 ? 'Volvió la señal: se envió 1 checklist pendiente.' : 'Volvió la señal: se enviaron ' + enviados + ' checklists pendientes.');
        else toast('No se pudo enviar. Los checklists siguen pendientes.');
        guardarPendientes(); refrescar();
        return;
      }
      var c = lista[i];
      if (sinSesion) { S.pendientes.push(c); guardarPendientes(); siguiente(i + 1); return; }
      enviarAlServidor(c).then(function (r) {
        if (r.ok) { c.estado = 'enviado'; c.folio = r.datos.folio; c.hh = r.datos.horas_hombre; delete c.aviso; enviados++; if (S.last && S.last.id === c.id) S.last = c; }
        else {
          if (r.status === 401) sinSesion = true;
          else if (r.status === 400 || r.status === 403) c.aviso = 'El servidor no lo aceptó: ' + (r.datos.mensaje || 'revisa los datos') + '.';
          S.pendientes.push(c);
        }
        guardarPendientes();
        siguiente(i + 1);
      });
    })(0);
  }

  /* ---------- P4 · Confirmación ---------- */
  function vistaP4() {
    var l = S.last;
    var ok = l.estado === 'enviado';
    var v = regAVista(l);
    var resumen = '<p>' + esc(v.area) + ' · ' + v.acts.length + (v.acts.length === 1 ? ' actividad' : ' actividades') + '</p>' +
      '<p>' + esc(v.equipo) + '</p>' +
      '<p>Horas hombre</p><p class="cifra">' + fmt(l.hh) + '</p>';
    app.innerHTML =
      barra('Inicio', 'p1') +
      '<div class="screen">' +
        '<div><p class="paso">Listo</p><h1>Confirmación</h1></div>' +
        (ok
          ? '<div class="tarjeta"><h2>Checklist enviado</h2>' +
              '<p>Estado: <span class="estado-ok">Enviado ✓</span></p>' +
              '<p>Folio: <strong>' + esc(l.folio) + '</strong></p>' + resumen + '</div>' +
            '<p class="ayuda">El programador ya lo ve en su bandeja.</p>'
          : '<div class="tarjeta alerta"><h2>Checklist guardado</h2>' +
              '<p>Estado: <span class="estado-pend">Pendiente de envío</span></p>' +
              '<p class="estado-pend">Se enviará al recuperar señal</p>' +
              '<p>Quedó guardado en este teléfono: no se pierde si cierras la aplicación.</p>' +
              (l.aviso ? '<p>' + esc(l.aviso) + ' Se reintentará cuando haya conexión.</p>' : '') + resumen + '</div>' +
            '<p class="ayuda">Puedes abrir un checklist nuevo. Si hace falta avisar ya, usa la radio como siempre.</p>') +
        '<div id="horas-p4"></div>' +
        '<div class="acciones"><button type="button" class="btn-primario" id="nuevo">Nuevo checklist</button>' +
          '<button type="button" class="btn-sec" id="doc-p4">Ver documento para imprimir</button>' +
          '<button type="button" class="btn-sec" data-go="lista">Ver mis checklists</button></div>' +
      '</div>';
    $('#nuevo').addEventListener('click', function () {
      S.draft = nuevoBorrador(); S.last = null; S.firmado = false; go('p1');
    });
    $('#doc-p4').addEventListener('click', function () { abrirDocumento(regAVista(S.last)); });
    function horas() {
      var c = document.getElementById('horas-p4');
      if (c) c.innerHTML = tarjetaHoras(l.fecha, l.turno, minutosTurno(l.fecha, l.turno), 'Llevas en el turno');
    }
    horas();
    cargarMios().then(horas);
  }

  /* ---------- Lista: «Mis checklists» (supervisor) o «Bandeja» (programador y planificador) ---------- */
  function urlLista() {
    var q = [];
    if (S.rango.desde) q.push('desde=' + encodeURIComponent(S.rango.desde));
    if (S.rango.hasta) q.push('hasta=' + encodeURIComponent(S.rango.hasta));
    return '/api/checklists' + (q.length ? '?' + q.join('&') : '');
  }
  function cargarLista() {
    var donde = ruta() === 'resumen' ? 'resumen' : 'lista';
    var pintar = donde === 'resumen' ? vistaResumen : vistaLista;
    S.lista = { estado: 'cargando', datos: [], status: 0, mensaje: '' };
    pintar(); reengancharIr();
    if (!S.senal) {
      S.lista = { estado: 'error', datos: [], status: 0, mensaje: 'No hay señal. Cuando vuelva, toca «Reintentar».' };
      pintar(); reengancharIr(); return;
    }
    pedir('GET', urlLista()).then(function (r) {
      if (ruta() !== donde) return;
      if (r.status === 401) { irALogin('Tu sesión expiró. Vuelve a iniciar sesión.'); return; }
      S.lista = r.ok
        ? { estado: 'ok', datos: (r.datos.checklists || []).map(aVista), status: r.status, mensaje: '' }
        : { estado: 'error', datos: [], status: r.status, mensaje: mensajeDe(r, 'No pudimos cargar la lista.') };
      if (r.ok) S.lista.limite = r.datos.limite || 200;
      if (r.ok && esSupervisor() && !S.rango.desde && !S.rango.hasta) S.mios = { estado: 'ok', datos: S.lista.datos };
      pintar(); reengancharIr();
    });
  }

  // Filtros de la bandeja que se aplican en el teléfono (las fechas se piden al servidor).
  function normalizarBusqueda(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); }
  function filtrarLista(datos) {
    var q = normalizarBusqueda(S.filtroTexto);
    return datos.filter(function (c) {
      if (S.filtroEstado === 'revisar') { var rv = revisarFecha(c); if (!rv || c.estado === 'anulado') return false; }
      else if (S.filtroEstado !== 'todos' && c.estado !== S.filtroEstado) return false;
      if (S.filtroTurno !== 'todos' && c.turno !== S.filtroTurno) return false;
      if (S.filtroArea !== 'todos' && c.area !== S.filtroArea) return false;
      if (S.filtroPersona !== 'todos' && (c.autor || '') !== S.filtroPersona) return false;
      if (!q) return true;
      if (String(c.id) === q.replace(/^#/, '')) return true;
      var texto = [c.area, c.equipo, c.obs].concat(c.acts.map(function (a) { return [a.n_ot, a.equipo, a.sub, a.detalle].join(' '); })).join(' ');
      return normalizarBusqueda(texto).indexOf(q) >= 0;
    }).sort(ordenLista);
  }
  // Orden de la bandeja: por fecha de envío (lo último que llegó, arriba) o por fecha del turno (noche sobre día).
  function ordenLista(a, b) {
    var ea = a.creadoEn || '', eb = b.creadoEn || '';
    if (S.orden === 'turno') {
      if (a.fecha !== b.fecha) return a.fecha < b.fecha ? 1 : -1;
      if (a.turno !== b.turno) return a.turno === 'noche' ? -1 : 1;
    }
    return ea < eb ? 1 : ea > eb ? -1 : b.id - a.id;
  }
  function hayFiltros() {
    return S.filtroEstado !== 'todos' || S.filtroTurno !== 'todos' || S.filtroArea !== 'todos' || S.filtroPersona !== 'todos' || !!S.filtroTexto;
  }
  function quitarFiltros() { S.filtroEstado = 'todos'; S.filtroTurno = 'todos'; S.filtroArea = 'todos'; S.filtroPersona = 'todos'; S.filtroTexto = ''; }

  function vistaLista() {
    var sup = esSupervisor(), L = S.lista, cuerpo;
    var titulo = sup ? 'Mis checklists' : 'Bandeja';
    if (L.estado === 'cargando') {
      cuerpo = '<p class="cargando" role="status" aria-busy="true">Cargando checklists…</p>';
    } else if (L.estado === 'error') {
      cuerpo = '<div class="banner-error" role="alert"><strong>⚠ No se pudo cargar la lista</strong>' +
        '<p>' + esc(L.mensaje) + '</p>' +
        '<button type="button" class="btn-primario" id="reintentar">Reintentar</button></div>';
    } else {
      var lista = filtrarLista(L.datos);
      var vigentes = lista.filter(function (c) { return c.estado !== 'anulado'; });
      var hhTotal = vigentes.reduce(function (t, c) { return t + (c.hh || 0); }, 0);
      if (!L.datos.length && (S.rango.desde || S.rango.hasta)) {
        cuerpo = '<div class="vacio"><h2>Sin checklists en esas fechas</h2><p>Prueba con otro rango o quita las fechas.</p></div>';
      } else if (!L.datos.length) {
        cuerpo = sup
          ? '<div class="vacio"><h2>Aún no has enviado checklists</h2><p>Cuando envíes uno, aparecerá aquí con su estado.</p>' +
              '<button type="button" class="btn-primario" data-go="p1">Crear un checklist</button></div>'
          : '<div class="vacio"><h2>Aún no hay checklists</h2><p>Cuando un supervisor envíe uno, aparecerá aquí.</p></div>';
      } else if (!lista.length) {
        cuerpo = '<div class="vacio"><h2>Sin resultados</h2><p>No hay checklists con estos filtros.</p>' +
          '<button type="button" class="btn-sec" id="reset-filtros">Quitar filtros</button></div>';
      } else {
        var porRevisar = L.datos.filter(function (c) { return c.estado !== 'anulado' && revisarFecha(c); }).length;
        cuerpo = (porRevisar && S.filtroEstado !== 'revisar'
            ? '<div class="banner-error" role="status"><strong>⚠ ' + porRevisar + (porRevisar === 1 ? ' checklist tiene' : ' checklists tienen') + ' la fecha por revisar</strong>' +
              '<p>Se enviaron antes de que empezara su turno, o mucho después.</p>' +
              '<button type="button" class="btn-sec" id="ver-revisar">Ver cuáles</button></div>'
            : '') +
          '<p class="ayuda" id="conteo">' + lista.length + (lista.length === 1 ? ' checklist' : ' checklists') +
            ' · ' + fmt(hhTotal) + ' horas hombre' + (vigentes.length < lista.length ? ' (sin contar anulados)' : '') +
            (L.datos.length >= (L.limite || 200) ? '. Se muestran los ' + (L.limite || 200) + ' más recientes: usa las fechas para ver otros.' : '') + '</p>' +
          '<ul class="lista">' + lista.map(tarjetaChecklist).join('') + '</ul>';
      }
    }
    var areas = [], personas = [];
    L.datos.forEach(function (c) {
      if (areas.indexOf(c.area) < 0) areas.push(c.area);
      if (c.autor && personas.indexOf(c.autor) < 0) personas.push(c.autor);
    });
    areas.sort(); personas.sort(function (a, b) { return a.localeCompare(b, 'es'); });
    if (S.filtroPersona !== 'todos' && personas.indexOf(S.filtroPersona) < 0) personas.push(S.filtroPersona);
    function sel(id, etiqueta, valores, actual, nombres) {
      return '<div class="campo"><label for="' + id + '">' + etiqueta + '</label><select id="' + id + '">' +
        valores.map(function (v) { return '<option value="' + esc(v) + '"' + (actual === v ? ' selected' : '') + '>' + esc((nombres && nombres[v]) || v) + '</option>'; }).join('') +
        '</select></div>';
    }
    var fT = fechaTurnoAhora(), tT = turnoAhora();
    app.innerHTML =
      '<header class="topbar"><span class="marca">ReporteMtto</span></header>' +
      '<div class="screen">' +
        '<div><p class="paso">' + esc(U().cargo) + '</p><h1>' + titulo + '</h1></div>' +
        (sup && L.estado === 'ok' ? tarjetaHoras(fT, tT, minutosTurno(fT, tT), 'Turno actual') : '') +
        (sup ? '<p class="ayuda">Solo ves los checklists que enviaste tú.</p>' : '') +
        (S.pendientes.length ? '<div id="aviso-pend" role="status"></div>' : '') +
        (!sup ? '<div class="acciones"><a class="btn-sec" href="#/resumen">Ver resumen de horas hombre por persona</a></div>' : '') +
        '<div class="campo"><label for="f-buscar">Buscar</label>' +
          '<input type="search" id="f-buscar" value="' + esc(S.filtroTexto) + '" placeholder="Folio, N° de OT o equipo" autocomplete="off" aria-describedby="ayuda-buscar">' +
          '<p class="ayuda" id="ayuda-buscar">Escribe el folio (ej: 152), un N° de OT o parte del nombre de un equipo.</p></div>' +
        '<div class="filtros">' +
          sel('f-estado', 'Estado', ['todos', 'enviado', 'recibido', 'anulado', 'revisar'], S.filtroEstado,
            { todos: 'Todos', enviado: 'Enviado', recibido: 'Recibido', anulado: 'Anulado', revisar: '⚠ Revisar fecha' }) +
          sel('f-turno', 'Turno', ['todos', 'día', 'noche'], S.filtroTurno, { todos: 'Todos' }) +
          sel('f-area', 'Área', ['todos'].concat(areas), S.filtroArea, { todos: 'Todas' }) +
          (!sup ? sel('f-persona', 'Enviado por', ['todos'].concat(personas), S.filtroPersona, { todos: 'Todas las personas' }) : '') +
          sel('f-orden', 'Ordenar por', ['envio', 'turno'], S.orden, { envio: 'Fecha de envío', turno: 'Fecha del turno' }) +
        '</div>' +
        cajaFechas() +
        (hayFiltros() && L.estado === 'ok' && L.datos.length ? '<button type="button" class="btn-link" id="quitar-filtros">Quitar filtros</button>' : '') +
        (!sup && L.estado === 'ok' && L.datos.length ? cajaExportar() : '') +
        cuerpo +
      '</div>';
    function redibujar(foco) {
      vistaLista(); reengancharIr();
      var f = foco && document.getElementById(foco);
      if (f) { f.focus(); if (f.type === 'search') try { f.setSelectionRange(f.value.length, f.value.length); } catch (e) { /* nada */ } }
    }
    $('#f-estado').addEventListener('change', function (e) { S.filtroEstado = e.target.value; redibujar('f-estado'); });
    $('#f-turno').addEventListener('change', function (e) { S.filtroTurno = e.target.value; redibujar('f-turno'); });
    $('#f-area').addEventListener('change', function (e) { S.filtroArea = e.target.value; redibujar('f-area'); });
    $('#f-orden').addEventListener('change', function (e) { S.orden = e.target.value; redibujar('f-orden'); });
    var fp = $('#f-persona');
    if (fp) fp.addEventListener('change', function (e) { S.filtroPersona = e.target.value; redibujar('f-persona'); });
    var espera = null;
    $('#f-buscar').addEventListener('input', function (e) {
      S.filtroTexto = e.target.value;
      clearTimeout(espera); espera = setTimeout(function () { redibujar('f-buscar'); }, 300);
    });
    engancharFechas(cargarLista);
    var rf = $('#reset-filtros'), qf = $('#quitar-filtros');
    if (rf) rf.addEventListener('click', function () { quitarFiltros(); redibujar(); });
    if (qf) qf.addEventListener('click', function () { quitarFiltros(); redibujar(); });
    engancharExportar();
    var vr = $('#ver-revisar');
    if (vr) vr.addEventListener('click', function () { S.filtroEstado = 'revisar'; redibujar('f-estado'); });
    var rt = $('#reintentar');
    if (rt) rt.addEventListener('click', function () { cargarLista(); });
    pintarAvisoPendientes();
  }

  function resumenOt(c) {
    var n = c.acts.length, con = c.acts.filter(function (a) { return a.n_ot; }).length;
    if (n === 1) return 'N° OT SAP: ' + (c.acts[0].n_ot ? esc(c.acts[0].n_ot) : '(vacío)');
    return 'N° OT SAP: ' + con + ' de ' + n + (con === n ? ' completos' : ' completos (faltan ' + (n - con) + ')');
  }
  function tarjetaChecklist(c) {
    return '<li class="tarjeta' + (c.estado === 'anulado' ? ' anulado' : '') + '">' +
      '<h2>Folio ' + esc(c.id) + ' · ' + esc(c.area) + '</h2>' +
      '<p>' + esc(c.equipo) + ' · ' + c.acts.length + (c.acts.length === 1 ? ' actividad' : ' actividades') + '</p>' +
      '<p>' + fmtFecha(c.fecha) + ' · turno ' + esc(c.turno) + (esSupervisor() ? '' : ' · ' + esc(c.autor || 'sin autor (prueba anterior)')) + '</p>' +
      '<p>Estado: ' + etiquetaEstado(c.estado) + ' · enviado ' + esc(fechaHora(c.creadoEn)) + '</p>' +
      (revisarFecha(c) && c.estado !== 'anulado' ? '<p class="aviso-fecha">⚠ ' + esc(revisarFecha(c).texto) + '</p>' : '') +
      '<p>' + resumenOt(c) + ' · Horas hombre: ' + fmt(c.hh) + '</p>' +
      '<div class="card-botones"><a class="btn-sec" href="#/ver/' + esc(c.id) + '">Ver detalle</a></div>' +
      '</li>';
  }

  /* ---------- Rango de fechas (bandeja y resumen): se le pide al servidor ---------- */
  function cajaFechas() {
    var activo = S.rango.desde || S.rango.hasta;
    return '<details class="tarjeta" id="caja-fechas"' + (activo ? ' open' : '') + '><summary>Fechas del turno' +
        (activo ? ': ' + (S.rango.desde ? fmtFecha(S.rango.desde) : '…') + ' a ' + (S.rango.hasta ? fmtFecha(S.rango.hasta) : '…') : ': los más recientes') + '</summary>' +
      '<div class="fila-2">' +
        '<div class="campo"><label for="f-desde">Desde</label><input type="date" id="f-desde" value="' + esc(S.rango.desde) + '"></div>' +
        '<div class="campo"><label for="f-hasta">Hasta</label><input type="date" id="f-hasta" value="' + esc(S.rango.hasta) + '"></div>' +
      '</div>' + campoErr('fechas') +
      '<div class="card-botones"><button type="button" class="btn-sec" id="f-semana">Últimos 7 días</button>' +
        '<button type="button" class="btn-primario" id="f-aplicar">Aplicar fechas</button></div>' +
      (activo ? '<button type="button" class="btn-link" id="f-sin-fechas">Quitar fechas</button>' : '') +
      '</details>';
  }
  function engancharFechas(recargar) {
    var ap = $('#f-aplicar');
    if (!ap) return;
    function isoDe(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
    ap.addEventListener('click', function () {
      var d = $('#f-desde').value, h = $('#f-hasta').value;
      if (d && h && d > h) { mostrarErr('err-fechas', 'La fecha «desde» es posterior a «hasta».', $('#f-desde')); $('#f-desde').focus(); return; }
      S.rango = { desde: d, hasta: h }; recargar();
    });
    $('#f-semana').addEventListener('click', function () {
      var hoy = new Date(fechaTurnoAhora() + 'T12:00:00'), ini = new Date(hoy); ini.setDate(ini.getDate() - 6);
      S.rango = { desde: isoDe(ini), hasta: isoDe(hoy) }; recargar();
    });
    var q = $('#f-sin-fechas');
    if (q) q.addEventListener('click', function () { S.rango = { desde: '', hasta: '' }; recargar(); });
  }

  /* ---------- Exportar a Excel: formato de las hojas diarias del programa (Lunes…Domingo) ----------
     Un archivo CSV (se abre con doble clic en Excel) con una fila por actividad de los checklists que se ven en la
     bandeja (con sus filtros), sin los anulados. Las columnas de lo programado quedan vacías: eso viene de SAP. */
  var COLS_EXCEL = ['N°Aviso', 'N° Orden', 'Fecha', 'Turno', 'Actividad', 'Equipo', 'Tipo', 'Encargado de actividad',
    'N° personas prog.', 'Duración Hrs', 'HH Prog.', 'N° Personas Real', 'Duración Real', 'HH Real', 'Estatus', 'Observaciones', 'Folio', 'Área'];
  function cajaExportar() {
    var n = filtrarLista(S.lista.datos).filter(function (c) { return c.estado !== 'anulado'; }).length;
    return '<details class="tarjeta" id="caja-exportar"><summary>Exportar a Excel (cumplimiento diario)</summary>' +
      '<p class="ayuda">Descarga las actividades de los ' + n + ' checklists que estás viendo (sin anulados), con las mismas columnas de las hojas diarias del programa. ' +
        'Trae el N° de Orden, así puedes cruzarlo con BUSCARV. Lo programado (aviso, tipo, HH prog.) queda vacío.</p>' +
      '<div class="campo"><label for="f-letra">En estas fechas, el turno de día es el</label><select id="f-letra">' +
        ['A', 'B'].map(function (l) { return '<option value="' + l + '"' + (S.turnoDiaExcel === l ? ' selected' : '') + '>Turno ' + l + ' (el de noche es el ' + (l === 'A' ? 'B' : 'A') + ')</option>'; }).join('') +
        '<option value="app"' + (S.turnoDiaExcel === 'app' ? ' selected' : '') + '>Dejar «día» o «noche»</option>' +
      '</select></div>' +
      '<button type="button" class="btn-primario" id="exportar"' + (n ? '' : ' disabled') + '>Descargar archivo para Excel</button></details>';
  }
  function engancharExportar() {
    var b = $('#exportar');
    if (!b) return;
    $('#f-letra').addEventListener('change', function (e) { S.turnoDiaExcel = e.target.value; });
    b.addEventListener('click', function () {
      var filas = filasExcel(filtrarLista(S.lista.datos), S.turnoDiaExcel);
      var nombre = 'cumplimiento_' + (S.rango.desde || filas.desde || 'inicio') + '_a_' + (S.rango.hasta || filas.hasta || 'hoy') + '.csv';
      descargarCsv(nombre, [COLS_EXCEL].concat(filas.filas));
      toast('Archivo descargado: ' + filas.filas.length + ' actividades.');
    });
  }
  function numExcel(n) { return n === '' || n === null || n === undefined ? '' : String(Math.round(n * 100) / 100).replace('.', ','); }
  function filasExcel(lista, letraDia) {
    var out = [], desde = '', hasta = '';
    lista.filter(function (c) { return c.estado !== 'anulado'; })
      .sort(function (a, b) { return a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : (a.turno === b.turno ? a.id - b.id : (a.turno === 'día' ? -1 : 1)); })
      .forEach(function (c) {
        if (!desde || c.fecha < desde) desde = c.fecha;
        if (!hasta || c.fecha > hasta) hasta = c.fecha;
        var turno = letraDia === 'app' ? c.turno : (c.turno === 'día' ? letraDia : (letraDia === 'A' ? 'B' : 'A'));
        c.acts.forEach(function (a) {
          var horas = (a.dur || 0) / 60;
          out.push(['', a.n_ot || '', fmtFecha(c.fecha), turno, a.sub, a.equipo, '', c.autor || '', '', '', '',
            c.trab, numExcel(horas), numExcel(horas * c.trab), 1, a.detalle, c.id, c.area]);
        });
      });
    return { filas: out, desde: desde, hasta: hasta };
  }
  function celdaCsv(v) {
    var t = String(v === null || v === undefined ? '' : v).replace(/\r?\n/g, ' ');
    if (/^[=+\-@]/.test(t)) t = "'" + t;               // que Excel no lo tome como fórmula
    return /[";]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
  }
  function descargarCsv(nombre, filas) {
    var texto = '\ufeff' + filas.map(function (f) { return f.map(celdaCsv).join(';'); }).join('\r\n') + '\r\n';
    var url = URL.createObjectURL(new Blob([texto], { type: 'text/csv;charset=utf-8' }));
    var a = document.createElement('a');
    a.href = url; a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
  }

  /* ---------- Resumen de horas hombre por persona (#/resumen) ----------
     Usa los mismos checklists y filtros de la bandeja (sin los anulados). Las HH de un checklist son las de toda la
     cuadrilla: (actividades + traslado + espera) × trabajadores, y se cuentan para quien lo envió. */
  function vistaResumen() {
    var L = S.lista, cuerpo;
    if (L.estado === 'cargando') cuerpo = '<p class="cargando" role="status" aria-busy="true">Cargando checklists…</p>';
    else if (L.estado === 'error') {
      cuerpo = '<div class="banner-error" role="alert"><strong>⚠ No se pudo cargar</strong><p>' + esc(L.mensaje) + '</p>' +
        '<button type="button" class="btn-primario" id="reintentar">Reintentar</button></div>';
    } else {
      var lista = filtrarLista(L.datos).filter(function (c) { return c.estado !== 'anulado'; });
      var fechas = [], porPersona = {};
      lista.forEach(function (c) {
        if (fechas.indexOf(c.fecha) < 0) fechas.push(c.fecha);
        var k = c.autor || 'Sin autor';
        var p = porPersona[k] || (porPersona[k] = { nombre: k, n: 0, hh: 0, dias: {} });
        p.n++; p.hh += c.hh || 0; p.dias[c.fecha] = (p.dias[c.fecha] || 0) + (c.hh || 0);
      });
      fechas.sort();
      var personas = Object.keys(porPersona).map(function (k) { return porPersona[k]; })
        .sort(function (a, b) { return b.hh - a.hh || a.nombre.localeCompare(b.nombre, 'es'); });
      var conDias = fechas.length > 0 && fechas.length <= 14;
      var total = personas.reduce(function (t, p) { return t + p.hh; }, 0);
      if (!lista.length) cuerpo = '<div class="vacio"><h2>Sin datos</h2><p>No hay checklists vigentes con estos filtros y fechas.</p></div>';
      else {
        cuerpo = '<p class="ayuda">' + lista.length + ' checklists · ' + personas.length + (personas.length === 1 ? ' persona' : ' personas') +
            ' · ' + fmt(total) + ' HH en total' + (fechas.length ? ' · del ' + fmtFecha(fechas[0]) + ' al ' + fmtFecha(fechas[fechas.length - 1]) : '') + '</p>' +
          (!conDias ? '<p class="ayuda">Elige un rango de 14 días o menos para ver las HH de cada día.</p>' : '') +
          '<div class="tabla-scroll"><table class="doc-tabla tabla-resumen"><thead><tr><th scope="col">Persona</th><th scope="col">Checklists</th><th scope="col">HH</th>' +
            (conDias ? fechas.map(function (f) { return '<th scope="col">' + fmtFecha(f).slice(0, 5) + '</th>'; }).join('') : '') + '</tr></thead><tbody>' +
          personas.map(function (p) {
            return '<tr><th scope="row"><button type="button" class="btn-link" data-persona="' + esc(p.nombre) + '">' + esc(p.nombre) + '</button></th>' +
              '<td>' + p.n + '</td><td><strong>' + fmt(p.hh) + '</strong></td>' +
              (conDias ? fechas.map(function (f) { return '<td>' + (p.dias[f] ? fmt(p.dias[f]) : '') + '</td>'; }).join('') : '') + '</tr>';
          }).join('') +
          '<tr class="fila-total"><th scope="row">Total</th><td>' + lista.length + '</td><td><strong>' + fmt(total) + '</strong></td>' +
            (conDias ? fechas.map(function (f) {
              return '<td>' + fmt(personas.reduce(function (t, p) { return t + (p.dias[f] || 0); }, 0)) + '</td>';
            }).join('') : '') + '</tr>' +
          '</tbody></table></div>' +
          '<p class="ayuda">HH de cada checklist = (actividades + traslado + espera) × trabajadores, para quien lo envió. Toca un nombre para ver sus checklists.</p>';
      }
    }
    var filtros = [];
    if (S.filtroTurno !== 'todos') filtros.push('turno ' + S.filtroTurno);
    if (S.filtroArea !== 'todos') filtros.push('área ' + S.filtroArea);
    if (S.filtroEstado !== 'todos') filtros.push('estado ' + (ESTADOS[S.filtroEstado] || S.filtroEstado));
    if (S.filtroPersona !== 'todos') filtros.push('persona ' + S.filtroPersona);
    if (S.filtroTexto) filtros.push('búsqueda «' + S.filtroTexto + '»');
    app.innerHTML = barra('Bandeja', 'lista') +
      '<div class="screen"><div><p class="paso">' + esc(U().cargo) + '</p><h1>Resumen de horas hombre</h1></div>' +
      cajaFechas() +
      (filtros.length ? '<p class="ayuda">Con los filtros de la bandeja: ' + esc(filtros.join(', ')) + '. <button type="button" class="btn-link" id="quitar-filtros">Quitarlos</button></p>' : '') +
      cuerpo + '</div>';
    engancharFechas(cargarLista);
    var rt = $('#reintentar');
    if (rt) rt.addEventListener('click', function () { cargarLista(); });
    var qf = $('#quitar-filtros');
    if (qf) qf.addEventListener('click', function () { quitarFiltros(); vistaResumen(); reengancharIr(); });
    $$('[data-persona]').forEach(function (b) {
      b.addEventListener('click', function () { quitarFiltros(); S.filtroPersona = b.getAttribute('data-persona'); S.filtroEstado = 'todos'; go('lista'); });
    });
  }

  /* ---------- Cambiar mi contraseña (#/clave): para todos los roles ---------- */
  function vistaClave() {
    app.innerHTML = barra('Volver', inicio()) +
      '<form class="screen" id="f-clave" novalidate>' +
        '<div><p class="paso">' + esc(U().nombre) + '</p><h1>Cambiar contraseña</h1></div>' +
        '<p class="ayuda">Usa al menos 8 caracteres. No la compartas: con ella se firman los checklists a tu nombre.</p>' +
        '<div class="campo"><label for="c-actual">Contraseña actual *</label>' +
          '<input type="password" id="c-actual" autocomplete="current-password" maxlength="128" aria-describedby="err-c-actual">' + campoErr('c-actual') + '</div>' +
        '<div class="campo"><label for="c-nueva">Contraseña nueva *</label>' +
          '<input type="password" id="c-nueva" autocomplete="new-password" maxlength="72" aria-describedby="err-c-nueva">' + campoErr('c-nueva') + '</div>' +
        '<div class="campo"><label for="c-repetir">Repite la contraseña nueva *</label>' +
          '<input type="password" id="c-repetir" autocomplete="new-password" maxlength="72" aria-describedby="err-c-repetir">' + campoErr('c-repetir') + '</div>' +
        '<p class="err" id="err-clave" role="alert"></p>' +
        '<div class="acciones"><button type="submit" class="btn-primario" id="c-guardar">Cambiar contraseña</button></div>' +
      '</form>';
    limpiarErroresAlEscribir($('#f-clave'));
    $('#f-clave').addEventListener('submit', function (e) {
      e.preventDefault();
      if (S.ocupado) return;
      var actual = $('#c-actual').value, nueva = $('#c-nueva').value, rep = $('#c-repetir').value, errs = {};
      if (!actual) errs['c-actual'] = 'Escribe tu contraseña actual.';
      if (nueva.length < 8) errs['c-nueva'] = 'La contraseña nueva debe tener al menos 8 caracteres.';
      else if (nueva === actual) errs['c-nueva'] = 'La contraseña nueva debe ser distinta de la actual.';
      if (!errs['c-nueva'] && rep !== nueva) errs['c-repetir'] = 'No coincide con la contraseña nueva. Escríbela igual.';
      $('#err-clave').textContent = '';
      if (aplicarErrores(['c-actual', 'c-nueva', 'c-repetir'], errs)) return;
      if (!S.senal) { $('#err-clave').textContent = '⚠ No hay señal. Para cambiar la contraseña necesitas conexión.'; return; }
      S.ocupado = true;
      var b = $('#c-guardar'); b.disabled = true; b.textContent = 'Guardando…'; b.setAttribute('aria-busy', 'true');
      pedir('POST', '/api/clave', { actual: actual, nueva: nueva }).then(function (r) {
        S.ocupado = false;
        if (r.ok && r.datos.access_token) {
          guardarSesion({ access_token: r.datos.access_token, refresh_token: r.datos.refresh_token, expires_at: r.datos.expires_at, usuario: r.datos.usuario });
          toast('Contraseña cambiada. Úsala la próxima vez que entres.');
          go(inicio()); return;
        }
        if (r.status === 401) { irALogin('Tu sesión expiró. Vuelve a iniciar sesión.'); return; }
        b.disabled = false; b.textContent = 'Cambiar contraseña'; b.removeAttribute('aria-busy');
        var e2 = (r.datos && r.datos.errores) || {}, map = {};
        if (e2.actual) map['c-actual'] = e2.actual;
        if (e2.nueva) map['c-nueva'] = e2.nueva;
        if (Object.keys(map).length) { aplicarErrores(['c-actual', 'c-nueva', 'c-repetir'], map); return; }
        $('#err-clave').textContent = '⚠ ' + mensajeDe(r, 'No se pudo cambiar la contraseña.');
      });
    });
  }

  /* ---------- Detalle de un checklist (#/ver/N): consultar, recibir, editar OT, anular e imprimir ---------- */
  function cargarDetalle() {
    var id = partes()[1] || '';
    S.detalle = { estado: 'cargando', dato: null, status: 0, mensaje: '' };
    vistaVer(); reengancharIr();
    if (!S.senal) {
      S.detalle = { estado: 'error', dato: null, status: 0, mensaje: 'No hay señal. Cuando vuelva, toca «Reintentar».' };
      vistaVer(); reengancharIr(); return;
    }
    pedir('GET', '/api/checklists?id=' + encodeURIComponent(id)).then(function (r) {
      if (ruta() !== 'ver' || (partes()[1] || '') !== id) return;
      if (r.status === 401) { irALogin('Tu sesión expiró. Vuelve a iniciar sesión.'); return; }
      if (r.ok) S.detalle = { estado: 'ok', dato: aVista(r.datos.checklist), status: 200, mensaje: '' };
      else if (r.status === 404) S.detalle = { estado: 'no', dato: null, status: 404, mensaje: mensajeDe(r, 'Ese checklist no existe o no tienes acceso a él.') };
      else S.detalle = { estado: 'error', dato: null, status: r.status, mensaje: mensajeDe(r, 'No pudimos cargar el checklist.') };
      vistaVer(); reengancharIr();
    });
  }

  function vistaVer() {
    var D = S.detalle, cuerpo;
    if (D.estado === 'cargando') {
      cuerpo = '<p class="cargando" role="status" aria-busy="true">Cargando checklist…</p>';
    } else if (D.estado === 'no') {
      cuerpo = '<div class="vacio" role="alert"><h2>No encontrado</h2><p>' + esc(D.mensaje) + '</p>' +
        '<p class="ayuda">Revisa el número del folio o vuelve a la lista.</p>' +
        '<button type="button" class="btn-primario" data-go="lista">Volver a la lista</button></div>';
    } else if (D.estado === 'error') {
      cuerpo = '<div class="banner-error" role="alert"><strong>⚠ No se pudo cargar el checklist</strong><p>' + esc(D.mensaje) + '</p>' +
        '<button type="button" class="btn-primario" id="reintentar">Reintentar</button></div>';
    } else {
      cuerpo = fichaDetalle(D.dato) + accionesDetalle(D.dato);
    }
    app.innerHTML = barra('Volver', 'lista') +
      '<div class="screen"><div><p class="paso">Checklist</p><h1>' + (D.dato ? 'Folio ' + esc(D.dato.id) : 'Detalle') + '</h1></div>' + cuerpo + '</div>';
    var rt = $('#reintentar');
    if (rt) rt.addEventListener('click', function () { cargarDetalle(); });
    if (D.estado === 'ok') engancharAcciones(D.dato);
  }

  function fichaDetalle(c) {
    function fila(k, v) { return '<tr><th scope="row">' + k + '</th><td>' + v + '</td></tr>'; }
    return '<div class="tarjeta' + (c.estado === 'anulado' ? ' anulado' : '') + '">' +
      '<p>Estado: ' + etiquetaEstado(c.estado) + '</p>' +
      (c.estado === 'recibido' ? '<p>Recibido el ' + esc(fechaHora(c.recibidoEn)) + '</p>' : '') +
      (revisarFecha(c) && c.estado !== 'anulado' ? '<p class="aviso-fecha">⚠ ' + esc(revisarFecha(c).texto) +
        (U().rol === 'programador' ? ' Si está mal, corrígela en «Editar datos del checklist».' : '') + '</p>' : '') +
      (c.estado === 'anulado' ? '<p><strong>Anulado</strong> el ' + esc(fechaHora(c.anuladoEn)) + '. Motivo: «' + esc(c.motivo) + '»</p>' +
        '<p class="ayuda">No se borró: queda guardado para saber qué se anuló y por qué.</p>' : '') +
      '</div>' +
      '<table class="doc-tabla"><tbody>' +
        fila('Área', esc(c.area)) + fila('Equipo', esc(c.equipo)) +
        fila('Fecha turno', fmtFecha(c.fecha) + ' · ' + esc(c.turno)) +
        fila('Quien entrega', esc(c.autor || 'sin autor (prueba anterior)') + ' · ' + esc(c.cargo)) +
        fila('Firma', c.firma ? '<img class="firma-img" src="' + esc(c.firma) + '" alt="Firma de quien entrega">' : '<span class="ayuda">Sin firma guardada (checklist anterior a esta versión).</span>') +
        fila('Enviado', esc(fechaHora(c.creadoEn))) +
      '</tbody></table>' +
      '<h2 class="sub-titulo">Actividades (' + c.acts.length + ')</h2>' +
      '<ol class="lista act-lista">' + c.acts.map(function (a) {
        return '<li class="tarjeta act-ficha"><strong>Actividad ' + a.n + ' · ' + esc(a.inicio) + ' a ' + esc(a.termino) + '</strong>' +
          '<p>' + esc(a.equipo) + ' · ' + esc(a.sub) + '</p>' +
          '<p class="detalle-txt">' + esc(a.detalle) + '</p>' +
          '<p>N° OT SAP: ' + (a.n_ot ? esc(a.n_ot) : '(vacío)') + '</p></li>';
      }).join('') + '</ol>' +
      '<table class="doc-tabla"><tbody>' +
        fila('Observaciones', c.obs ? esc(c.obs) : '—') +
        fila('Duración de las actividades', fmtHM(c.dur || 0)) +
        fila('Trabajadores · traslado · espera', esc(c.trab) + ' · ' + esc(c.traslado) + ' min · ' + esc(c.espera) + ' min') +
        fila('Horas hombre', fmt(c.hh)) +
      '</tbody></table>';
  }

  // Botones según el rol. Ocultarlos no es el permiso: si alguien manda la acción igual, el servidor y la base la rechazan.
  function camposOt(c) {
    if (c.acts.some(function (a) { return !a.id; })) {
      return '<p class="ayuda">Este checklist se creó con la versión anterior y su N° de OT todavía no se puede editar aquí. ' +
        'El administrador debe volver a ejecutar <code>supabase/schema.sql</code> en Supabase (no borra nada).</p>';
    }
    return c.acts.map(function (a) {
      return '<div class="campo"><label for="ot-' + a.id + '">Actividad ' + a.n + ' · ' + esc(a.sub) + ' <span class="opc">(N° OT SAP)</span></label>' +
        '<input type="text" inputmode="numeric" maxlength="9" id="ot-' + a.id + '" data-act="' + a.id + '" aria-describedby="err-ot-' + a.id + '" value="' + esc(a.n_ot) + '" placeholder="Ej: 111254880">' +
        campoErr('ot-' + a.id) + '</div>';
    }).join('');
  }
  function accionesDetalle(c) {
    var u = U(), h = '<p class="err" id="err-accion" role="alert"></p>';
    var prog = u.rol === 'programador';
    var supPropio = esSupervisor() && c.creadoPor === u.id;
    if (prog && c.estado === 'enviado') {
      h += '<div class="tarjeta"><h2>Recibir</h2><p class="ayuda">Completa o corrige el N° de OT de cada actividad si falta.</p>' +
        camposOt(c) + '<button type="button" class="btn-primario" id="recibir">Marcar como recibido</button></div>';
    }
    if (prog && c.estado === 'recibido') {
      h += '<div class="tarjeta"><h2>N° OT SAP</h2>' + camposOt(c) +
        '<button type="button" class="btn-sec" id="guardar-ot">Guardar N° de OT</button></div>';
    }
    if (prog && (c.estado === 'enviado' || c.estado === 'recibido')) h += formEditar(c);
    if ((prog && c.estado !== 'anulado') || (supPropio && c.estado === 'enviado')) {
      h += '<details class="tarjeta" id="caja-anular"><summary>Anular este checklist</summary>' +
        '<p class="ayuda">No se borra: queda marcado como anulado, con el motivo, quién y cuándo.</p>' +
        '<div class="campo"><label for="motivo">Motivo de la anulación *</label>' +
        '<textarea id="motivo" maxlength="300" aria-describedby="err-motivo" placeholder="Ej: Lo envié dos veces">' + '</textarea>' + campoErr('motivo') + '</div>' +
        '<button type="button" class="btn-sec peligro" id="anular">Anular</button></details>';
    }
    if (supPropio && c.estado === 'recibido') h += '<p class="ayuda">El programador ya lo recibió. Si hay que anularlo, pídeselo a él.</p>';
    if (u.rol === 'planificador') h += '<p class="ayuda">Tu rol solo permite consultar e imprimir.</p>';
    h += '<div class="acciones"><button type="button" class="btn-sec" id="descargar">Ver documento para imprimir o guardar PDF</button></div>';
    h += historialCambios(c);
    return h;
  }

  /* Editar un checklist (programador): corrige los datos que el supervisor escribió mal. Queda en el historial. */
  function formEditar(c) {
    if (c.acts.some(function (a) { return !a.id; })) return '';
    function campo(k, etiqueta, control) { return '<div class="campo"><label for="e-' + k + '">' + etiqueta + '</label>' + control + campoErr(k) + '</div>'; }
    function texto(k, v, max, extra) {
      return '<input type="text" id="e-' + k + '" maxlength="' + max + '" value="' + esc(v) + '" aria-describedby="err-' + k + '"' + (extra || '') + '>';
    }
    return '<details class="tarjeta" id="caja-editar"><summary>Editar datos del checklist</summary>' +
      '<p class="ayuda">Corrige lo que el supervisor escribió mal. Cada cambio queda guardado en el historial con tu nombre, la fecha y el motivo. ' +
        'Las horas hombre se recalculan solas.</p>' +
      campo('area', 'Área *', texto('area', c.area, 80)) +
      '<div class="fila-2">' +
        campo('fecha_turno', 'Fecha del turno *', '<input type="date" id="e-fecha_turno" value="' + esc(c.fecha) + '" aria-describedby="err-fecha_turno">') +
        campo('turno', 'Turno *', '<select id="e-turno" aria-describedby="err-turno">' + ['día', 'noche'].map(function (t) {
          return '<option value="' + t + '"' + (c.turno === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select>') +
      '</div>' +
      '<div class="fila-2">' +
        campo('n_trabajadores', 'Trabajadores *', texto('n_trabajadores', c.trab, 2, ' inputmode="numeric"')) +
        campo('min_traslado', 'Traslado (min)', texto('min_traslado', c.traslado, 3, ' inputmode="numeric"')) +
      '</div>' +
      campo('min_espera_bloqueo', 'Espera de bloqueo (min)', texto('min_espera_bloqueo', c.espera, 3, ' inputmode="numeric"')) +
      c.acts.map(function (a) {
        var k = 'act' + a.n + '_';
        return '<fieldset class="tarjeta"><legend>Actividad ' + a.n + '</legend>' +
          campo(k + 'equipo', 'Equipo *', texto(k + 'equipo', a.equipo, 80)) +
          campo(k + 'equipo_actividad', 'Equipo de la actividad *', texto(k + 'equipo_actividad', a.sub, 120)) +
          campo(k + 'detalle_realizado', 'Detalle realizado *', '<textarea id="e-' + k + 'detalle_realizado" maxlength="2000" aria-describedby="err-' + k + 'detalle_realizado">' + esc(a.detalle) + '</textarea>') +
          '<div class="fila-2">' +
            campo(k + 'hora_inicio', 'Inicio *', texto(k + 'hora_inicio', a.inicio, 5, ' inputmode="numeric" placeholder="HH:MM" data-hora')) +
            campo(k + 'hora_termino', 'Término *', texto(k + 'hora_termino', a.termino, 5, ' inputmode="numeric" placeholder="HH:MM" data-hora')) +
          '</div></fieldset>';
      }).join('') +
      campo('observaciones', 'Observaciones', '<textarea id="e-observaciones" maxlength="2000" aria-describedby="err-observaciones">' + esc(c.obs) + '</textarea>') +
      campo('motivo_edicion', 'Motivo del cambio *', '<textarea id="e-motivo_edicion" maxlength="300" aria-describedby="err-motivo_edicion" placeholder="Ej: El capataz informó que terminó a las 11:30"></textarea>') +
      '<button type="button" class="btn-primario" id="guardar-edicion">Guardar cambios</button></details>';
  }

  var NOMBRE_CAMPO = {
    area: 'Área', fecha_turno: 'Fecha del turno', turno: 'Turno', observaciones: 'Observaciones', n_trabajadores: 'Trabajadores',
    min_traslado: 'Traslado (min)', min_espera_bloqueo: 'Espera de bloqueo (min)', n_ot: 'N° OT SAP', equipo: 'Equipo',
    equipo_actividad: 'Equipo de la actividad', detalle_realizado: 'Detalle realizado', hora_inicio: 'Inicio', hora_termino: 'Término'
  };
  function historialCambios(c) {
    if (!c.cambios || !c.cambios.length) return '';
    function valor(campo, v) {
      if (v === null || v === undefined || v === '') return '(vacío)';
      if (campo === 'fecha_turno') return fmtFecha(v);
      if (campo === 'hora_inicio' || campo === 'hora_termino') return String(v).slice(0, 5);
      return v;
    }
    var grupos = [];
    c.cambios.forEach(function (x) {
      var g = grupos[grupos.length - 1];
      if (!g || g.hecho_en !== x.hecho_en || g.quien !== x.quien) grupos.push(g = { hecho_en: x.hecho_en, quien: x.quien, motivo: x.motivo, items: [] });
      g.items.push(x);
    });
    return '<details class="tarjeta" id="historial"><summary>Historial de cambios (' + c.cambios.length + ')</summary>' +
      '<ol class="lista">' + grupos.map(function (g) {
        return '<li><p><strong>' + esc(fechaHora(g.hecho_en)) + ' · ' + esc(g.quien || '') + '</strong></p>' +
          (g.motivo ? '<p>Motivo: «' + esc(g.motivo) + '»</p>' : '') +
          '<ul>' + g.items.map(function (x) {
            var act = x.id_actividad ? c.acts.filter(function (a) { return String(a.id) === String(x.id_actividad); })[0] : null;
            return '<li>' + (act ? 'Actividad ' + act.n + ' · ' : '') + esc(NOMBRE_CAMPO[x.campo] || x.campo) + ': ' +
              esc(valor(x.campo, x.antes)) + ' → <strong>' + esc(valor(x.campo, x.despues)) + '</strong></li>';
          }).join('') + '</ul></li>';
      }).join('') + '</ol></details>';
  }

  function engancharAcciones(c) {
    function accion(boton, cuerpo, exito) {
      if (S.ocupado) return;
      $('#err-accion').textContent = '';
      if (!S.senal) { $('#err-accion').textContent = '⚠ No hay señal. Lo que escribiste sigue aquí: reintenta cuando vuelva.'; return; }
      S.ocupado = true;
      var txt = boton.textContent; boton.disabled = true; boton.textContent = 'Guardando…'; boton.setAttribute('aria-busy', 'true');
      pedir('PATCH', '/api/checklists?id=' + encodeURIComponent(c.id), cuerpo).then(function (r) {
        S.ocupado = false;
        if (r.ok) { toast(exito); S.detalle = { estado: 'ok', dato: aVista(r.datos.checklist), status: 200, mensaje: '' }; vistaVer(); reengancharIr(); return; }
        if (r.status === 401) { irALogin('Tu sesión expiró. Vuelve a iniciar sesión.'); return; }
        boton.disabled = false; boton.textContent = txt; boton.removeAttribute('aria-busy');
        var errores = (r.datos && r.datos.errores) || {}, marcado = false;
        if (r.status === 400) {
          Object.keys(errores).forEach(function (k) {
            var m = /^ot_(\d+)$/.exec(k);
            if (m) { var inp = document.getElementById('ot-' + m[1]); mostrarErr('err-ot-' + m[1], errores[k], inp); if (!marcado && inp) inp.focus(); marcado = true; }
            if (k === 'motivo' && cuerpo.accion === 'anular') { mostrarErr('err-motivo', errores.motivo, $('#motivo')); $('#motivo').focus(); marcado = true; }
            if (cuerpo.accion === 'editar') {
              var id = k === 'motivo' ? 'motivo_edicion' : k, inp2 = document.getElementById('e-' + id);
              if (inp2) { mostrarErr('err-' + id, errores[k], inp2); if (!marcado) inp2.focus(); marcado = true; }
            }
          });
        }
        if (!marcado) $('#err-accion').textContent = '⚠ ' + mensajeDe(r, 'No se pudo guardar el cambio.') + ' Lo que escribiste sigue aquí.';
      });
    }
    // Lee los N° de OT de la pantalla; devuelve null si alguno está mal (y lo marca).
    function leerOts(soloCambios) {
      var ots = {}, malo = null;
      $$('[data-act]').forEach(function (inp) {
        var v = inp.value.trim(), id = inp.getAttribute('data-act');
        var antes = (c.acts.filter(function (a) { return String(a.id) === id; })[0] || {}).n_ot || '';
        if (v && !/^\d{9}$/.test(v)) { mostrarErr('err-ot-' + id, 'El N° de OT tiene 9 dígitos, por ejemplo 111254880. Corrígelo o déjalo vacío.', inp); if (!malo) malo = inp; return; }
        mostrarErr('err-ot-' + id, '', inp);
        if (!soloCambios || v !== antes) ots[id] = v;
      });
      if (malo) { malo.focus(); return null; }
      return ots;
    }
    $$('[data-act]').forEach(function (inp) { inp.addEventListener('input', function () { mostrarErr('err-ot-' + inp.getAttribute('data-act'), '', inp); }); });
    var bRec = $('#recibir');
    if (bRec) bRec.addEventListener('click', function () {
      var ots = leerOts(true); if (!ots) return;
      accion(bRec, { accion: 'recibir', ots: ots }, 'Checklist recibido.');
    });
    var bOt = $('#guardar-ot');
    if (bOt) bOt.addEventListener('click', function () {
      var ots = leerOts(true); if (!ots) return;
      if (!Object.keys(ots).length) { $('#err-accion').textContent = '⚠ No cambiaste ningún N° de OT.'; return; }
      accion(bOt, { accion: 'editar_ot', ots: ots }, 'N° de OT guardado.');
    });
    var bAn = $('#anular');
    if (bAn) bAn.addEventListener('click', function () {
      var inp = $('#motivo'), v = inp.value.trim();
      if (v.length < 5) { mostrarErr('err-motivo', 'Escribe el motivo de la anulación (al menos 5 caracteres), por ejemplo «Lo envié dos veces».', inp); inp.focus(); return; }
      accion(bAn, { accion: 'anular', motivo: v }, 'Checklist anulado. Queda guardado con su motivo.');
    });
    var m = $('#motivo');
    if (m) m.addEventListener('input', function () { mostrarErr('err-motivo', '', m); });
    var bDoc = $('#descargar');
    if (bDoc) bDoc.addEventListener('click', function () { abrirDocumento(c); });

    var bEd = $('#guardar-edicion');
    if (bEd) {
      $$('#caja-editar input, #caja-editar textarea, #caja-editar select').forEach(function (inp) {
        inp.addEventListener('input', function () { mostrarErr('err-' + inp.id.replace(/^e-/, ''), '', inp); });
      });
      $$('#caja-editar [data-hora]').forEach(function (inp) {
        inp.addEventListener('blur', function () { inp.value = normalizarHora(inp.value); });
      });
      bEd.addEventListener('click', function () {
        function v(k) { return document.getElementById('e-' + k).value.trim(); }
        var errs = {}, ids = [];
        function req(k, msg) { ids.push(k); if (!v(k)) errs[k] = msg; }
        req('area', 'Falta el área.');
        req('fecha_turno', 'Falta la fecha del turno.');
        req('n_trabajadores', 'Falta el N° de trabajadores.');
        if (!errs.n_trabajadores && (!esEntero(v('n_trabajadores')) || +v('n_trabajadores') < 1 || +v('n_trabajadores') > 50)) errs.n_trabajadores = 'Es un número entero entre 1 y 50.';
        ['min_traslado', 'min_espera_bloqueo'].forEach(function (k) { ids.push(k); if (v(k) && (!esEntero(v(k)) || +v(k) > 600)) errs[k] = 'Son minutos enteros, entre 0 y 600.'; });
        var acts = c.acts.map(function (a) {
          var k = 'act' + a.n + '_';
          ['hora_inicio', 'hora_termino'].forEach(function (h) { var el = document.getElementById('e-' + k + h); el.value = normalizarHora(el.value); });
          req(k + 'equipo', 'Falta el equipo.');
          req(k + 'equipo_actividad', 'Falta el equipo de la actividad.');
          req(k + 'detalle_realizado', 'Falta el detalle realizado.');
          ids.push(k + 'hora_inicio', k + 'hora_termino');
          if (!HORA_OK.test(v(k + 'hora_inicio'))) errs[k + 'hora_inicio'] = 'Usa HH:MM, por ejemplo 08:30.';
          if (!HORA_OK.test(v(k + 'hora_termino'))) errs[k + 'hora_termino'] = 'Usa HH:MM, por ejemplo 10:15.';
          else if (v(k + 'hora_termino') === v(k + 'hora_inicio')) errs[k + 'hora_termino'] = 'No puede ser igual a la de inicio.';
          return { id_actividad: a.id, equipo: v(k + 'equipo'), equipo_actividad: v(k + 'equipo_actividad'), detalle_realizado: v(k + 'detalle_realizado'),
            hora_inicio: v(k + 'hora_inicio'), hora_termino: v(k + 'hora_termino') };
        });
        var foco = {}; ids.forEach(function (k) { foco[k] = 'e-' + k; });
        if (aplicarErrores(ids, errs, foco)) return;
        var datos = {
          area: v('area'), fecha_turno: v('fecha_turno'), turno: v('turno'), observaciones: v('observaciones'),
          n_trabajadores: v('n_trabajadores'), min_traslado: v('min_traslado') || 0, min_espera_bloqueo: v('min_espera_bloqueo') || 0, actividades: acts
        };
        var igual = datos.area === c.area && datos.fecha_turno === c.fecha && datos.turno === c.turno && datos.observaciones === (c.obs || '') &&
          +datos.n_trabajadores === +c.trab && +datos.min_traslado === +c.traslado && +datos.min_espera_bloqueo === +c.espera &&
          acts.every(function (x, i) { var a = c.acts[i]; return x.equipo === a.equipo && x.equipo_actividad === a.sub && x.detalle_realizado === a.detalle && x.hora_inicio === a.inicio && x.hora_termino === a.termino; });
        if (igual) { $('#err-accion').textContent = '⚠ No cambiaste ningún dato.'; $('#err-accion').scrollIntoView({ block: 'center' }); return; }
        if (v('motivo_edicion').length < 5) {
          mostrarErr('err-motivo_edicion', 'Escribe por qué se cambia (al menos 5 caracteres).', $('#e-motivo_edicion')); $('#e-motivo_edicion').focus(); return;
        }
        $('#err-accion').textContent = '';
        accion(bEd, { accion: 'editar', motivo: v('motivo_edicion'), datos: datos }, 'Cambios guardados. Quedaron en el historial.');
      });
    }
  }

  /* ---------- Diálogo ---------- */
  var dlg = document.getElementById('doc-dialog');
  function abrirDialogo(html) {
    dlg.innerHTML = html;
    if (!dlg.open) dlg.showModal();
  }

  /* ---------- Documento en el formato oficial (tamaño carta, «Hoja X de Y») ----------
     Réplica del «Check list entrega trabajos de mantenimiento» validado por el mandante. Cada hoja repite la
     cabecera y lleva las líneas de actividad que caben; si no caben, siguen en la hoja siguiente.
     Se imprime con el navegador: desde el teléfono, una impresora de la red o «Guardar como PDF». */
  var ALTO_TABLA = 98.7;    // mm de la tabla de actividades en una hoja (21 líneas de 4,7 mm, como el formato)
  var ALTO_VACIA = 4.7;     // mm de una línea vacía
  var LINEA = 4.2;          // mm de cada renglón de texto dentro de una línea (letra de 9 pt)
  var RELLENO = 1.2;        // mm de relleno y borde de cada línea
  var ALTO_OBS = 14;        // mm del recuadro de observaciones (crece si el texto es largo)
  var ANCHO_OBS = 196 - 3.6;   // ancho útil (mm) del recuadro de observaciones
  var COL_EQUIPO = 39.2 - 2.4, COL_DETALLE = 82.3 - 2.4;   // ancho útil (mm) de las columnas que pueden ocupar varios renglones
  var docEl = document.getElementById('doc-print');
  var medidor = null;

  // Cuántos renglones ocupa un texto en una columna: se mide con el navegador, con la misma letra del documento.
  function renglones(txt, anchoMm) {
    if (!medidor) {
      medidor = document.createElement('div');
      medidor.className = 'd-medidor';
      medidor.setAttribute('aria-hidden', 'true');
      document.body.appendChild(medidor);
    }
    medidor.style.width = anchoMm + 'mm';
    medidor.textContent = txt || ' ';
    var mm = medidor.getBoundingClientRect().height / (96 / 25.4);
    return Math.max(1, Math.round(mm / LINEA));
  }
  // Corta un texto en trozos que quepan en «max» renglones (por palabras).
  function trozos(txt, max) {
    var res = [], resto = String(txt || '').trim();
    while (renglones(resto, COL_DETALLE) > max) {
      var palabras = resto.split(/(\s+)/), lo = 1, hi = palabras.length, mejor = 1;
      while (lo <= hi) {                         // búsqueda binaria de cuántas palabras caben
        var mid = (lo + hi) >> 1;
        if (renglones(palabras.slice(0, mid).join(''), COL_DETALLE) <= max) { mejor = mid; lo = mid + 1; } else hi = mid - 1;
      }
      res.push(palabras.slice(0, mejor).join('').trim());
      resto = palabras.slice(mejor).join('').trim();
    }
    res.push(resto);
    return res;
  }
  function paginar(c) {
    var varios = equiposUnicos(c.acts).length > 1;
    var maxRenglones = Math.floor((ALTO_TABLA - RELLENO) / LINEA) - 1;
    var filas = [];
    c.acts.forEach(function (a) {
      var eq = varios ? a.equipo + ' – ' + a.sub : a.sub;
      var rEq = renglones(eq, COL_EQUIPO);
      trozos(a.detalle, maxRenglones).forEach(function (t, i) {
        var txt = i ? '(continuación) ' + t : t;
        var lin = Math.max(rEq, renglones(txt, COL_DETALLE));
        filas.push({ n: a.n, eq: eq, txt: txt, ini: i ? '' : a.inicio, fin: i ? '' : a.termino, ot: i ? '' : (a.n_ot || ''),
          dur: i ? 0 : ((a.inicio && a.termino) ? duracion(a.inicio, a.termino) : 0),
          alto: Math.max(ALTO_VACIA, lin * LINEA + RELLENO) });
      });
    });
    var hojas = [[]], usado = 0;
    filas.forEach(function (f) {
      if (usado + f.alto > ALTO_TABLA && hojas[hojas.length - 1].length) { hojas.push([]); usado = 0; }
      hojas[hojas.length - 1].push(f); usado += f.alto;
    });
    // Observaciones largas: su recuadro (en la última hoja) crece y la tabla de esa hoja se achica lo mismo.
    // Si las líneas de la última hoja ya no caben, las observaciones pasan a una hoja más.
    c._obsAlto = Math.max(ALTO_OBS, renglonesObs(c.obs) * LINEA + 3);
    var extra = c._obsAlto - ALTO_OBS;
    var ult = hojas[hojas.length - 1];
    if (ult.reduce(function (s2, f) { return s2 + f.alto; }, 0) + extra > ALTO_TABLA) hojas.push([]);
    return hojas;
  }
  function renglonesObs(txt) {
    if (!String(txt || '').trim()) return 0;
    renglones('', 1);   // crea el medidor
    medidor.style.width = ANCHO_OBS + 'mm';
    medidor.textContent = txt;
    return Math.round(medidor.getBoundingClientRect().height / (96 / 25.4) / LINEA);
  }
  function hojaHtml(c, filas, n, total) {
    var ultima = n === total;
    var usado = filas.reduce(function (s, f) { return s + f.alto; }, 0);
    var cuerpo = filas.map(function (f) {
      return '<tr style="height:' + f.alto.toFixed(2) + 'mm"><td class="c">' + esc(f.n) + '</td><td>' + esc(f.eq) + '</td><td class="det">' + esc(f.txt) +
        '</td><td class="c">' + esc(f.ini) + '</td><td class="c">' + esc(f.fin) + '</td><td class="c">' + esc(f.ot) + '</td></tr>';
    }).join('');
    // Líneas vacías hasta completar la tabla, como en la hoja impresa (la última toma lo que sobra).
    var altoTabla = ultima ? ALTO_TABLA - (c._obsAlto - ALTO_OBS) : ALTO_TABLA;
    var vacias = Math.max(0, Math.floor((altoTabla - usado) / ALTO_VACIA + 1e-6)), resto = Math.max(0, altoTabla - usado - vacias * ALTO_VACIA);
    for (var i = 0; i < vacias; i++) cuerpo += '<tr style="height:' + (ALTO_VACIA + (i === vacias - 1 ? resto : 0)).toFixed(2) + 'mm"><td></td><td></td><td></td><td></td><td></td><td></td></tr>';
    var sigue = ultima ? '' : 'Continúa en la hoja ' + (n + 1);
    // Recuadro con su etiqueta: «pos» = [dónde parte la etiqueta, qué ancho tiene], en % del recuadro, medidos sobre la hoja oficial.
    function caja(etq, valor, pos, cls) {
      return '<div class="d-caja ' + (cls || '') + '"><span class="d-etq" style="left:' + pos[0] + '%;width:' + pos[1] + '%">' + etq + '</span>' +
        '<div class="d-val' + (String(valor).replace(/<[^>]*>/g, '').length > 40 ? ' chico' : '') + '">' + valor + '</div></div>';
    }
    return '<section class="hoja" aria-label="Hoja ' + n + ' de ' + total + '">' +
      // Logo de la empresa (el mismo del formato oficial). Si la empresa no tiene logo cargado, va su nombre.
      '<div class="d-top">' + (/sigma/i.test(c.empresa || 'Sigma')
        ? '<img class="d-logo" src="img/logo-sigma.jpg" alt="Sigma">'
        : '<span class="d-marca">' + esc(c.empresa) + '</span>') +
        '<span class="d-hoja">Hoja ' + n + ' de ' + total + (c.id ? ' · Folio ' + esc(c.id) : (c.previa ? ' · Vista previa, sin enviar' : ' · Pendiente de envío')) + '</span></div>' +
      '<div class="d-barra titulo">CHECK LIST ENTREGA TRABAJOS DE MANTENIMIENTO</div>' +
      '<div class="d-fila f3">' + caja('ÁREA', esc(c.area), [2, 26]) + caja('EQUIPO', esc(c.equipo), [6, 40]) +
        caja('FECHA TURNO', fmtFecha(c.fecha) + ' · ' + esc(c.turno), [10, 44]) + '</div>' +
      '<div class="d-fila f4">' + caja('NOMBRE QUIEN ENTREGA', esc(c.autor || ''), [2, 70]) + caja('CARGO', esc(c.cargo || ''), [4, 53]) +
        caja('EMPRESA', esc(c.empresa || ''), [5, 53]) + caja('FIRMA', c.firma ? '<img src="' + esc(c.firma) + '" alt="Firma">' : '', [2, 95], 'firma') + '</div>' +
      '<div class="d-fila f4">' + caja('NOMBRE QUIEN RECIBE', '', [2, 70]) + caja('CARGO / SAP', '', [4, 53]) + caja('EMPRESA', '', [5, 53]) +
        caja('FIRMA', '', [2, 95], 'firma') + '</div>' +
      '<div class="d-barra grande">EVALUACIÓN DE LAS ACTIVIDADES EJECUTADAS</div>' +
      '<table class="d-tabla"><colgroup><col style="width:7%"><col style="width:20%"><col style="width:42%"><col style="width:9%"><col style="width:9%"><col style="width:13%"></colgroup>' +
        '<thead><tr><th>N°</th><th>EQUIPO</th><th>DETALLE REALIZADO</th><th>HORA INICIO</th><th>HORA TÉRMINO</th><th>N° OT SAP</th></tr></thead>' +
        '<tbody>' + cuerpo + '</tbody></table>' +
      '<div class="d-barra mayor">OBSERVACIONES DETECTADAS DURANTE RECEPCIÓN DE ACTIVIDADES</div>' +
      '<div class="d-obs" style="height:' + (ultima ? c._obsAlto : ALTO_OBS) + 'mm">' + (ultima ? esc(c.obs) : '<em>' + sigue + '</em>') + '</div>' +
      '<div class="d-ind"><div class="d-ind-t">INDICACIONES FINALES</div><ul>' +
        '<li>Check list debe ser completado en terreno</li>' +
        '<li>Check list debe ser escaneado y adjuntado en cierre técnico de OT (SAP)</li>' +
        '<li>Check list debe ser entregado en físico a Ingeniero de Confiabilidad para análisis del trabajo</li></ul></div>' +
      '<div class="d-barra chica">REGISTRO DE PARTICIPANTES Y HORAS UTILIZADAS EN LA ACTIVIDAD</div>' +
      '<div class="d-fila f4 d-reg">' +
        // Cada hoja lleva la duración de SUS actividades; si hay varias hojas, también el total del checklist.
        // Traslado, bloqueo y trabajadores son del checklist completo y se repiten en cada hoja.
        caja('DURACIÓN ACTIVIDAD', (filas.length && filas.every(function (f) { return !f.ini; })
            ? '—<span class="d-total">Continúa la actividad ' + esc(filas[0].n) + '</span>'   // hoja con solo la continuación de un detalle largo
            : fmtHM(filas.reduce(function (t, f) { return t + f.dur; }, 0))) +
          (total > 1 ? '<span class="d-total">Total del checklist: ' + fmtHM(c.dur || 0) + '</span>' : ''), [3, 85]) +
        caja('TIEMPO TRASLADO', esc(c.traslado) + ' min', [12, 76]) +
        caja('TIEMPO ESPERA BLOQUEO', esc(c.espera) + ' min', [12, 76]) +
        caja('N° TRABAJADORES', esc(c.trab), [12, 76]) + '</div>' +
      '</section>';
  }
  function abrirDocumento(c) {
    var hojas = paginar(c);
    var html = hojas.map(function (f, i) { return '<div class="hoja-wrap">' + hojaHtml(c, f, i + 1, hojas.length) + '</div>'; }).join('');
    docEl.innerHTML = (c.previa
      ? '<div class="doc-barra no-print">' +
          '<button type="button" class="btn-primario" id="doc-cerrar">‹ Volver a la firma</button>' +
          '<p class="ayuda"><strong>Vista previa: todavía no se envía.</strong> Así va a salir la hoja (' + hojas.length + (hojas.length === 1 ? ' hoja' : ' hojas') +
            '). Si algo está mal, vuelve y corrige con «Volver». Se imprime después de enviarlo, ya con su folio.</p>' +
        '</div>'
      : '<div class="doc-barra no-print">' +
          '<button type="button" class="btn-sec" id="doc-cerrar">‹ Cerrar</button>' +
          '<button type="button" class="btn-primario" id="doc-imprimir">Imprimir o guardar PDF</button>' +
          '<p class="ayuda">' + hojas.length + (hojas.length === 1 ? ' hoja' : ' hojas') + ' tamaño carta. En el teléfono, elige una impresora o «Guardar como PDF».' +
            (c.estado === 'anulado' ? ' <strong>Este checklist está anulado.</strong>' : '') + '</p>' +
        '</div>') + html;
    docEl.hidden = false;
    document.body.classList.add('con-doc');
    escalarHojas();
    ctl('doc-cerrar').onclick = cerrarDocumento;
    if (ctl('doc-imprimir')) ctl('doc-imprimir').onclick = function () { window.print(); };
    ctl('doc-cerrar').focus();
  }
  function escalarHojas() {
    if (docEl.hidden) return;
    var ancho = 816;   // 216 mm (carta) a 96 ppp
    var esc2 = Math.min(1, (window.innerWidth - 16) / ancho);
    $$('.hoja-wrap', docEl).forEach(function (w) {
      var h = w.firstChild;
      h.style.transform = esc2 < 1 ? 'scale(' + esc2 + ')' : '';
      w.style.height = esc2 < 1 ? (h.offsetHeight * esc2) + 'px' : '';
      w.style.width = esc2 < 1 ? (ancho * esc2) + 'px' : '';
    });
  }
  function cerrarDocumento() {
    if (!docEl || docEl.hidden) return;
    docEl.hidden = true; docEl.innerHTML = '';
    document.body.classList.remove('con-doc');
  }
  window.addEventListener('resize', escalarHojas);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrarDocumento(); });

  /* ---------- Catálogo (solo programador): áreas → equipos → sub equipos ---------- */
  function cargarCatalogoVista() {
    S.cat.estado = 'cargando'; vistaCatalogo();
    if (!S.senal) { S.cat = { estado: 'error', mensaje: 'No hay señal. Cuando vuelva, toca «Reintentar».', verQuitados: S.cat.verQuitados }; vistaCatalogo(); return; }
    pedir('GET', '/api/catalogo').then(function (r) {
      if (ruta() !== 'catalogo') return;
      if (r.status === 401) { irALogin('Tu sesión expiró. Vuelve a iniciar sesión.'); return; }
      if (r.ok) { guardarCatalogo(r.datos.catalogo || []); S.cat.estado = 'ok'; }
      else { S.cat.estado = 'error'; S.cat.mensaje = mensajeDe(r, 'No pudimos cargar el catálogo.'); }
      vistaCatalogo();
    });
  }
  var abiertosCat = {};
  function vistaCatalogo() {
    var C = S.cat, cuerpo;
    if (C.estado === 'cargando' || C.estado === 'nada') cuerpo = '<p class="cargando" role="status" aria-busy="true">Cargando catálogo…</p>';
    else if (C.estado === 'error') cuerpo = '<div class="banner-error" role="alert"><strong>⚠ No se pudo cargar el catálogo</strong><p>' + esc(C.mensaje) + '</p>' +
      '<button type="button" class="btn-primario" id="reintentar">Reintentar</button></div>';
    else {
      var ver = C.verQuitados;
      var areas = hijos(null, 'area', ver);
      cuerpo = '<label class="check"><input type="checkbox" id="ver-quitados"' + (ver ? ' checked' : '') + '> Mostrar también lo quitado</label>' +
        '<ul class="cat-lista">' + areas.map(function (a) {
          var eqs = hijos(a.id, 'equipo', ver);
          return '<li>' + itemCat(a, eqs.length + (eqs.length === 1 ? ' equipo' : ' equipos')) +
            '<details class="cat-hijos"' + (abiertosCat[a.id] ? ' open' : '') + ' data-abre="' + a.id + '"><summary>Equipos de ' + esc(a.nombre) + '</summary>' +
            '<ul class="cat-lista">' + eqs.map(function (e) {
              var subs = hijos(e.id, 'sub', ver);
              return '<li>' + itemCat(e, subs.length + (subs.length === 1 ? ' sub equipo' : ' sub equipos')) +
                '<details class="cat-hijos"' + (abiertosCat[e.id] ? ' open' : '') + ' data-abre="' + e.id + '"><summary>Sub equipos de ' + esc(e.nombre) + '</summary>' +
                '<ul class="cat-lista">' + subs.map(function (s) { return '<li>' + itemCat(s, '') + '</li>'; }).join('') + '</ul>' +
                formNuevo('sub', e.id, 'Nuevo sub equipo de ' + e.nombre) + '</details></li>';
            }).join('') + '</ul>' +
            formNuevo('equipo', a.id, 'Nuevo equipo de ' + a.nombre) + '</details></li>';
        }).join('') + '</ul>' +
        formNuevo('area', '', 'Nueva área');
    }
    app.innerHTML =
      '<header class="topbar"><span class="marca">ReporteMtto</span></header>' +
      '<div class="screen">' +
        '<div><p class="paso">' + esc(U().cargo) + '</p><h1>Catálogo de equipos</h1></div>' +
        '<p class="ayuda">Son las listas que ven el supervisor y el capataz al crear un checklist. Quitar algo no lo borra ni cambia los checklists antiguos: solo deja de aparecer en las listas. Si falta algo, el supervisor puede elegir «Otro (escribir)».</p>' +
        '<p class="err" id="err-cat" role="alert"></p>' + cuerpo + '</div>';
    reengancharIr();
    var rt = $('#reintentar');
    if (rt) rt.addEventListener('click', cargarCatalogoVista);
    var vq = $('#ver-quitados');
    if (vq) vq.addEventListener('change', function () { S.cat.verQuitados = vq.checked; vistaCatalogo(); });
    $$('[data-abre]').forEach(function (d) { d.addEventListener('toggle', function () { abiertosCat[d.getAttribute('data-abre')] = d.open; }); });
    $$('form[data-nuevo]').forEach(function (f) {
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var inp = f.querySelector('input'), nombre = inp.value.trim().replace(/\s+/g, ' ');
        var errEl = f.querySelector('.err');
        if (!nombre) { errEl.textContent = '⚠ Escribe el nombre.'; inp.focus(); return; }
        var tipo = f.getAttribute('data-nuevo'), padre = f.getAttribute('data-padre');
        cambiarCat('POST', '/api/catalogo', { tipo: tipo, padre: padre ? Number(padre) : null, nombre: nombre }, f.querySelector('button'), errEl, function (r) {
          if (padre) abiertosCat[padre] = true;
          toast(r.datos.mensaje || 'Agregado.');
        });
      });
      f.querySelector('input').addEventListener('input', function () { f.querySelector('.err').textContent = ''; });
    });
    $$('[data-renombrar]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-renombrar');
        var it = (S.catalogo || []).filter(function (c) { return String(c.id) === id; })[0];
        if (!it) return;
        abrirDialogo('<h2 id="doc-title">Renombrar</h2>' +
          '<p class="ayuda">Los checklists ya enviados conservan el nombre antiguo.</p>' +
          '<div class="campo"><label for="nuevo-nombre">Nombre *</label><input type="text" id="nuevo-nombre" maxlength="80" value="' + esc(it.nombre) + '">' +
          '<p class="err" id="err-nuevo-nombre" role="alert"></p></div>' +
          '<div class="acciones"><button type="button" class="btn-primario" id="dlg-si">Guardar</button>' +
          '<button type="button" class="btn-sec" id="dlg-no">Cancelar</button></div>');
        var inp = $('#nuevo-nombre', dlg); inp.focus(); inp.select();
        $('#dlg-no', dlg).addEventListener('click', function () { dlg.close(); });
        $('#dlg-si', dlg).addEventListener('click', function () {
          var v = inp.value.trim().replace(/\s+/g, ' ');
          if (!v) { $('#err-nuevo-nombre', dlg).textContent = '⚠ Escribe el nombre.'; inp.focus(); return; }
          if (v === it.nombre) { dlg.close(); return; }
          cambiarCat('PATCH', '/api/catalogo?id=' + id, { nombre: v }, $('#dlg-si', dlg), $('#err-nuevo-nombre', dlg), function () { dlg.close(); toast('Nombre guardado.'); });
        });
      });
    });
    $$('[data-activo]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-id'), activar = b.getAttribute('data-activo') === 'si';
        cambiarCat('PATCH', '/api/catalogo?id=' + id, { activo: activar }, b, $('#err-cat'), function () {
          toast(activar ? 'Reactivado: vuelve a aparecer en las listas.' : 'Quitado de las listas. Puedes reactivarlo con «Mostrar también lo quitado».');
        });
      });
    });
  }
  function itemCat(it, extra) {
    return '<div class="cat-item' + (it.activo ? '' : ' quitado') + '">' +
      '<span><strong>' + esc(it.nombre) + '</strong>' + (it.activo ? '' : ' <span class="estado estado-anulado">Quitado</span>') +
        (extra ? '<br><span class="ayuda">' + extra + '</span>' : '') + '</span>' +
      '<span class="cat-botones">' +
        '<button type="button" class="btn-sec" data-renombrar="' + it.id + '" aria-label="Renombrar ' + esc(it.nombre) + '">Renombrar</button>' +
        (it.activo
          ? '<button type="button" class="btn-sec peligro" data-id="' + it.id + '" data-activo="no" aria-label="Quitar ' + esc(it.nombre) + '">Quitar</button>'
          : '<button type="button" class="btn-sec" data-id="' + it.id + '" data-activo="si" aria-label="Reactivar ' + esc(it.nombre) + '">Reactivar</button>') +
      '</span></div>';
  }
  function formNuevo(tipo, padre, etiqueta) {
    var id = 'nuevo-' + tipo + '-' + (padre || 'raiz');
    return '<form class="cat-nuevo" data-nuevo="' + tipo + '" data-padre="' + padre + '" novalidate>' +
      '<label for="' + id + '">' + esc(etiqueta) + '</label>' +
      '<div class="fila"><input type="text" id="' + id + '" maxlength="80" placeholder="Nombre">' +
      '<button type="submit" class="btn-sec">Agregar</button></div>' +
      '<p class="err" role="alert"></p></form>';
  }
  function cambiarCat(metodo, url, cuerpo, boton, errEl, exito) {
    if (S.ocupado) return;
    if (!S.senal) { errEl.textContent = '⚠ No hay señal. Reintenta cuando vuelva.'; return; }
    S.ocupado = true;
    var txt = boton.textContent; boton.disabled = true; boton.textContent = 'Guardando…';
    pedir(metodo, url, cuerpo).then(function (r) {
      S.ocupado = false;
      if (r.status === 401) { irALogin('Tu sesión expiró. Vuelve a iniciar sesión.'); return; }
      if (!r.ok) { boton.disabled = false; boton.textContent = txt; errEl.textContent = '⚠ ' + mensajeDe(r, 'No se pudo guardar.'); return; }
      exito(r);
      cargarCatalogoVista();
    });
  }

  /* ---------- Controles del prototipo (simulan la señal y un envío alterado) ---------- */
  ctl('ctl-senal').addEventListener('change', function (e) {
    S.senal = (e.target.value === 'con');
    var r = ruta();
    if (S.senal && S.pendientes.length) { reenviarPendientes(); return; }
    if (r === 'lista') cargarLista(); else if (r === 'ver') cargarDetalle(); else if (r === 'catalogo') cargarCatalogoVista();
    else if (r === 'p4') { vistaP4(); reengancharIr(); } else if (r === 'p1') pintarAvisoPendientes();
  });
  ctl('ctl-poc').addEventListener('change', function (e) { S.pocInvalido = (e.target.value === 'invalido'); });

  window.addEventListener('hashchange', render);

  // Otra pestaña cambió la sesión o los pendientes: esta se pone al día.
  window.addEventListener('storage', function (e) {
    if (e.key === CLAVE_SES) {
      var antes = S.sesion && S.sesion.usuario.id;
      S.sesion = leerSesion();
      if (!S.sesion) { S.pendientes = []; S.avisoLogin = 'Cerraste sesión en otra pestaña.'; render(); return; }
      if (S.sesion.usuario.id !== antes) { cargarPendientes(); render(); }
      return;
    }
    if (e.key === CLAVE_CAT) { S.catalogo = leerCatalogo(); return; }
    if (S.sesion && e.key === clavePend() && !S.reenviando) {
      S.pendientes = leerPendientes();
      S.pendientes.forEach(normalizarReg);
      if (ruta() === 'p1' || ruta() === 'lista') pintarAvisoPendientes();
    }
  });

  // Si el teléfono vuelve a tener conexión, se reintenta solo.
  window.addEventListener('online', function () { if (S.senal && S.pendientes.length) reenviarPendientes(); });

  // Los controles de simulación solo aparecen con «?pruebas» en la dirección (por ejemplo …vercel.app/?pruebas#/login).
  // En el uso normal y en las sesiones con usuarios no se ven: la falta de señal real se detecta sola (el envío falla
  // y queda pendiente en el teléfono) y no hay un botón que altere el envío.
  if (!/[?&]pruebas\b/.test(location.search)) {
    ctl('protobar').hidden = true;
    ctl('ctl-senal').value = 'con';
    ctl('ctl-poc').value = 'normal';
  }
  // Al recargar, el navegador puede recordar lo elegido en los controles (por ejemplo «Sin señal»).
  // La app parte de lo que muestran, para que la pantalla y el comportamiento digan lo mismo.
  S.senal = ctl('ctl-senal').value !== 'sin';
  S.pocInvalido = ctl('ctl-poc').value === 'invalido';

  if (S.sesion) cargarPendientes();
  render();
  if (S.sesion) cargarCatalogo().then(refrescarP1SiVacio);
  if (S.sesion && S.senal && S.pendientes.length) reenviarPendientes();   // pendientes de una visita anterior
})();
