'use strict';
/* /api/checklists  (cada checklist es un reporte: un área con una o varias actividades)
   GET              → lista de reportes que la persona puede ver (RLS decide cuáles), con sus actividades
   GET   ?id=N      → un reporte con su firma (404 si no existe o no es de la persona)
   POST             → crea un reporte con sus actividades (solo supervisor o capataz)
   GET   ?desde=AAAA-MM-DD&hasta=AAAA-MM-DD → los de ese rango de fechas de turno (hasta 1000)
   PATCH ?id=N      → recibir, editar los N° de OT de las actividades, anular (baja lógica) o editar los datos
                      (solo el programador, con motivo; la base anota cada cambio en «cambios»), según el rol
   Denegar por defecto: el servidor revisa la sesión y el rol antes de cada acción, y la base lo vuelve a revisar con RLS. */
const { validar, validarAccion } = require('./_validar');
const { db, ErrorHttp, ErrorServicio } = require('./_supa');
const { usuarioDe } = require('./_usuario');

const NO_ENCONTRADO = new ErrorHttp(404, 'no_encontrado', 'Ese checklist no existe o no tienes acceso a él.');
const COLS_LISTA = 'id_checklist,area,equipo,fecha_turno,turno,observaciones,n_trabajadores,min_traslado,min_espera_bloqueo,' +
  'duracion_min,horas_hombre,cargo,estado,creado_en,creado_por,recibido_en,anulado_en,motivo_anulacion,' +
  'equipo_actividad,hora_inicio,hora_termino,detalle_realizado,n_ot';   // columnas de los checklists antiguos
const COLS_ACT = 'actividades(id_actividad,n,equipo,equipo_actividad,detalle_realizado,hora_inicio,hora_termino,duracion_min,n_ot)';

function cuerpo(req) {
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
  return b;
}
function idDe(req) {
  const q = req.query && req.query.id !== undefined ? req.query.id : new URL(req.url, 'http://x').searchParams.get('id');
  if (q === null || q === undefined || q === '') return null;
  return /^\d{1,15}$/.test(String(q)) ? String(q) : 'invalido';
}
function esSupervisor(u) { return u.rol === 'supervisor' || u.rol === 'capataz'; }

// Las actividades en orden. Un checklist antiguo que aún no tiene su fila en «actividades» (creado por la versión
// anterior después de migrar la base) se muestra con su única actividad, leída de la cabecera.
function ordenar(f) {
  if (!Array.isArray(f.actividades)) f.actividades = [];
  if (!f.actividades.length && f.equipo_actividad && f.hora_inicio) {
    f.actividades = [{ id_actividad: null, n: 1, equipo: f.equipo, equipo_actividad: f.equipo_actividad, detalle_realizado: f.detalle_realizado,
      hora_inicio: f.hora_inicio, hora_termino: f.hora_termino, duracion_min: f.duracion_min, n_ot: f.n_ot }];
  }
  f.actividades.sort((a, b) => a.n - b.n);
  ['equipo_actividad', 'hora_inicio', 'hora_termino', 'detalle_realizado', 'n_ot'].forEach((k) => { delete f[k]; });
  return f;
}

async function conAutores(filas, token) {
  const ids = [...new Set(filas.map((f) => f.creado_por).filter(Boolean))];
  const nombres = {};
  if (ids.length) {
    const p = await db('perfiles?select=id,nombre,empresa&id=in.(' + ids.map(encodeURIComponent).join(',') + ')', { token });
    (p || []).forEach((x) => { nombres[x.id] = x; });
  }
  return filas.map((f) => { const p = f.creado_por && nombres[f.creado_por]; return Object.assign(ordenar(f), { autor: p ? p.nombre : null, empresa: p ? p.empresa : null }); });
}

async function uno(id, token) {
  const filas = await db('checklists?select=' + COLS_LISTA + ',firma,recibido_por,' + COLS_ACT + '&id_checklist=eq.' + id, { token });
  if (!Array.isArray(filas) || !filas[0]) throw NO_ENCONTRADO;
  return filas[0];
}

// Historial de cambios de un checklist, con el nombre de quien cambió. Si la base todavía no tiene la tabla
// «cambios» (no se ha vuelto a ejecutar schema.sql), se devuelve vacío en vez de fallar.
async function historial(id, token) {
  let filas;
  try { filas = await db('cambios?select=id_actividad,campo,antes,despues,motivo,hecho_por,hecho_en&id_checklist=eq.' + id + '&order=hecho_en.desc,id.desc&limit=200', { token }); }
  catch (e) { if (e instanceof ErrorServicio) return []; throw e; }
  const ids = [...new Set((filas || []).map((f) => f.hecho_por).filter(Boolean))];
  const nombres = {};
  if (ids.length) {
    const p = await db('perfiles?select=id,nombre&id=in.(' + ids.map(encodeURIComponent).join(',') + ')', { token });
    (p || []).forEach((x) => { nombres[x.id] = x.nombre; });
  }
  return (filas || []).map((f) => Object.assign(f, { quien: f.hecho_por ? (nombres[f.hecho_por] || 'otra cuenta') : 'administrador' }));
}

function fechaParam(req, k) {
  const v = req.query && req.query[k] !== undefined ? req.query[k] : new URL(req.url, 'http://x').searchParams.get(k);
  if (v === null || v === undefined || v === '') return null;
  const s = String(v);
  const d = new Date(s + 'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== s) {
    throw new ErrorHttp(400, 'validacion', 'Las fechas del filtro no son válidas. Usa el formato AAAA-MM-DD.');
  }
  return s;
}

async function listar(req, res, u) {
  const id = idDe(req);
  if (id === 'invalido') throw NO_ENCONTRADO;
  if (id) {
    const [f] = await conAutores([await uno(id, u.token)], u.token);
    f.cambios = await historial(id, u.token);
    return res.status(200).json({ checklist: f });
  }
  // Sin rango: los 200 enviados más recientemente (así un checklist atrasado de un turno antiguo no queda fuera).
  // Con rango de fechas de turno: todos los del rango (hasta 1000). El orden en pantalla lo elige la bandeja.
  const desde = fechaParam(req, 'desde'), hasta = fechaParam(req, 'hasta');
  if (desde && hasta && desde > hasta) throw new ErrorHttp(400, 'validacion', 'La fecha «desde» es posterior a la fecha «hasta».');
  let q = 'checklists?select=' + COLS_LISTA + ',' + COLS_ACT + '&order=creado_en.desc';
  if (desde) q += '&fecha_turno=gte.' + desde;
  if (hasta) q += '&fecha_turno=lte.' + hasta;
  q += '&limit=' + (desde || hasta ? 1000 : 200);
  const filas = await db(q, { token: u.token });
  return res.status(200).json({ checklists: await conAutores(filas || [], u.token), limite: desde || hasta ? 1000 : 200 });
}

async function crear(req, res, u) {
  if (!esSupervisor(u)) throw new ErrorHttp(403, 'sin_permiso', 'Tu rol (' + u.cargo + ') no permite crear checklists. Solo el supervisor o el capataz los crean.');
  const b = cuerpo(req);
  if (!b || typeof b !== 'object') return res.status(400).json({ error: 'cuerpo_invalido', mensaje: 'El envío no trae datos válidos.', errores: {} });
  const { errores, datos } = validar(b);
  if (!datos) {
    return res.status(400).json({ error: 'validacion', mensaje: 'El servidor no guardó el checklist: ' + Object.values(errores).join(' '), errores });
  }
  // Una sola operación en la base: la cabecera y todas sus actividades se guardan juntas, o no se guarda nada.
  // El autor y el cargo los pone la base a partir de la cuenta, no de lo que mande el teléfono.
  const p = {
    area: datos.area, equipo: datos.equipo, fecha_turno: datos.fecha_turno, turno: datos.turno,
    observaciones: datos.observaciones, n_trabajadores: datos.n_trabajadores, min_traslado: datos.min_traslado,
    min_espera_bloqueo: datos.min_espera_bloqueo, id_envio: datos.id_envio, firma: datos.firma,
    actividades: datos.actividades
  };
  const r = await db('rpc/crear_reporte', { method: 'POST', body: { p }, token: u.token });
  if (!r || !r.folio) throw new ErrorServicio('Respuesta inesperada de la base de datos');
  // 201: reporte nuevo. 200: ese reporte ya estaba guardado y se devuelve el mismo folio.
  return res.status(r.repetido ? 200 : 201).json({
    folio: r.folio, repetido: !!r.repetido,
    duracion_min: r.duracion_min, horas_hombre: Number(r.horas_hombre), estado: r.estado
  });
}

async function cambiar(req, res, u) {
  const id = idDe(req);
  if (!id || id === 'invalido') throw NO_ENCONTRADO;
  const { errores, datos } = validarAccion(cuerpo(req));
  if (!datos) return res.status(400).json({ error: 'validacion', mensaje: Object.values(errores).join(' '), errores });

  const actual = await uno(id, u.token);   // si no lo puede ver (no es suyo o no existe): 404
  const yaEsta = { recibido: 'Este checklist ya fue recibido.', anulado: 'Este checklist está anulado: ya no se puede cambiar.' };

  if (datos.accion === 'recibir' || datos.accion === 'editar_ot') {
    if (u.rol !== 'programador') {
      throw new ErrorHttp(403, 'sin_permiso', 'Tu rol (' + u.cargo + ') no permite ' +
        (datos.accion === 'recibir' ? 'recibir checklists. Solo el programador los recibe.' : 'cambiar el N° de OT. Solo el programador lo completa.'));
    }
    if (datos.accion === 'recibir' && actual.estado !== 'enviado') throw new ErrorHttp(409, 'estado', yaEsta[actual.estado] || 'Este checklist no se puede recibir.');
    if (datos.accion === 'editar_ot' && actual.estado === 'anulado') throw new ErrorHttp(409, 'estado', yaEsta.anulado);
    const propias = (actual.actividades || []).map((a) => String(a.id_actividad));
    const ajena = Object.keys(datos.ots).find((k) => propias.indexOf(k) < 0);
    if (ajena) return res.status(400).json({ error: 'validacion', mensaje: 'Una de las actividades no pertenece a este checklist.', errores: { ots: 'Actividad ' + ajena + ' no pertenece a este checklist.' } });
    try {
      await db('rpc/recibir_reporte', { method: 'POST', body: { p_id: Number(id), p_ots: datos.ots, p_recibir: datos.accion === 'recibir' }, token: u.token });
    } catch (e) {
      if (e instanceof ErrorHttp && e.estado === 409) throw new ErrorHttp(409, 'estado', 'Otra persona cambió este checklist recién. Actualiza la lista y revisa su estado.');
      throw e;
    }
  } else if (datos.accion === 'editar') {
    if (u.rol !== 'programador') throw new ErrorHttp(403, 'sin_permiso', 'Tu rol (' + u.cargo + ') no permite editar checklists. Solo el programador los corrige.');
    if (actual.estado === 'anulado') throw new ErrorHttp(409, 'estado', yaEsta.anulado);
    const propias = (actual.actividades || []).map((a) => String(a.id_actividad));
    const recibidas = datos.cambios.actividades.map((a) => a.id_actividad);
    if (propias.indexOf('null') >= 0) throw new ErrorHttp(409, 'estado', 'Este checklist se creó con la versión anterior: el administrador debe volver a ejecutar supabase/schema.sql antes de editarlo.');
    if (recibidas.length !== propias.length || recibidas.some((k) => propias.indexOf(k) < 0)) {
      return res.status(400).json({ error: 'validacion', mensaje: 'Las actividades no corresponden a este checklist. Actualiza y vuelve a intentar.', errores: { actividades: 'Las actividades no corresponden a este checklist.' } });
    }
    try {
      await db('rpc/editar_reporte', { method: 'POST', body: { p_id: Number(id), p: datos.cambios, p_motivo: datos.motivo }, token: u.token });
    } catch (e) {
      if (e instanceof ErrorHttp && e.estado === 409) throw new ErrorHttp(409, 'estado', 'Otra persona cambió este checklist recién. Actualiza y revisa su estado.');
      if (e instanceof ErrorServicio) throw new ErrorHttp(503, 'sin_edicion', 'No se pudo editar. Si es la primera vez, el administrador debe volver a ejecutar supabase/schema.sql en Supabase.');
      throw e;
    }
  } else {                                 // anular
    if (u.rol === 'programador') {
      if (actual.estado === 'anulado') throw new ErrorHttp(409, 'estado', yaEsta.anulado);
    } else if (esSupervisor(u)) {
      if (actual.creado_por !== u.id) throw NO_ENCONTRADO;
      if (actual.estado === 'recibido') throw new ErrorHttp(409, 'estado', 'El programador ya lo recibió. Si hay que anularlo, pídeselo a él.');
      if (actual.estado !== 'enviado') throw new ErrorHttp(409, 'estado', yaEsta[actual.estado] || 'Este checklist no se puede anular.');
    } else {
      throw new ErrorHttp(403, 'sin_permiso', 'Tu rol (' + u.cargo + ') solo permite consultar.');
    }
    // Se exige que el estado no haya cambiado mientras tanto (si otra persona lo cambió, no se pisa).
    const filas = await db('checklists?select=id_checklist&id_checklist=eq.' + id + '&estado=eq.' + encodeURIComponent(actual.estado),
      { method: 'PATCH', body: { estado: 'anulado', motivo_anulacion: datos.motivo }, token: u.token, prefer: 'return=representation' });
    if (!Array.isArray(filas) || !filas[0]) throw new ErrorHttp(409, 'estado', 'Otra persona cambió este checklist recién. Actualiza la lista y revisa su estado.');
  }
  const [f] = await conAutores([await uno(id, u.token)], u.token);
  f.cambios = await historial(id, u.token);
  return res.status(200).json({ checklist: f });
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (!['GET', 'POST', 'PATCH'].includes(req.method)) {
      res.setHeader('Allow', 'GET, POST, PATCH');
      return res.status(405).json({ error: 'metodo_no_permitido', mensaje: 'Método no permitido.' });
    }
    const u = await usuarioDe(req);        // sin sesión válida y rol, no sigue
    if (req.method === 'GET') return await listar(req, res, u);
    if (req.method === 'POST') return await crear(req, res, u);
    return await cambiar(req, res, u);
  } catch (e) {
    if (e instanceof ErrorHttp) return res.status(e.estado).json({ error: e.codigo, mensaje: e.message });
    console.error('[checklists] ' + e.message); // el mensaje no incluye claves ni tokens
    return res.status(503).json({ error: 'servicio_no_disponible', mensaje: 'No pudimos conectar con el sistema. No es un error tuyo: reintenta en un momento.' });
  }
};
