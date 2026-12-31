'use strict';
/* Validación en el servidor del reporte (checklist).
   Es la que manda: si un dato no cumple, no se guarda, aunque el formulario lo haya dejado pasar.
   Solo se leen los campos de la lista; cualquier otro campo que llegue se ignora.
   Versión final: un reporte es un área con varias actividades (las líneas de «Evaluación de las actividades ejecutadas»). */

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const ID_ENVIO = /^[A-Za-z0-9-]{8,64}$/;
const OT = /^\d{9}$/;
const MAX_ACTIVIDADES = 20;
const MAX_FIRMA = 200000;   // caracteres de la imagen PNG en base64 (una firma pesa unos 10 000)

function texto(v) { return typeof v === 'string' ? v.trim() : ''; }

function entero(v) {
  if (typeof v === 'number' && Number.isInteger(v)) return v;
  if (typeof v === 'string' && /^\d+$/.test(v.trim())) return parseInt(v.trim(), 10);
  return null;
}

function fechaValida(s) {
  if (!FECHA.test(s)) return false;
  const d = new Date(s + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

function aMin(hhmm) { const p = hhmm.split(':'); return parseInt(p[0], 10) * 60 + parseInt(p[1], 10); }
function duracion(ini, fin) { return (aMin(fin) - aMin(ini) + 1440) % 1440; }

// El recuadro EQUIPO de la cabecera: los equipos de las actividades, sin repetir.
function equiposDe(acts) {
  const vistos = [];
  acts.forEach((a) => { if (vistos.indexOf(a.equipo) < 0) vistos.push(a.equipo); });
  const t = vistos.join(', ');
  return t.length <= 200 ? t : t.slice(0, 199) + '…';
}

function validarActividad(a, n, errores) {
  const pre = 'Actividad ' + n + ': ';
  const clave = (c) => 'act' + n + '_' + c;
  const x = (a && typeof a === 'object' && !Array.isArray(a)) ? a : {};

  const equipo = texto(x.equipo);
  if (!equipo) errores[clave('equipo')] = pre + 'falta el equipo.';
  else if (equipo.length > 80) errores[clave('equipo')] = pre + 'el equipo puede tener hasta 80 caracteres.';

  const sub = texto(x.equipo_actividad);
  if (!sub) errores[clave('equipo_actividad')] = pre + 'falta el equipo de la actividad (sub equipo).';
  else if (sub.length > 120) errores[clave('equipo_actividad')] = pre + 'el equipo de la actividad puede tener hasta 120 caracteres.';

  const detalle = texto(x.detalle_realizado);
  if (!detalle) errores[clave('detalle_realizado')] = pre + 'falta el detalle realizado.';
  else if (detalle.length > 2000) errores[clave('detalle_realizado')] = pre + 'el detalle puede tener hasta 2000 caracteres.';

  const inicio = texto(x.hora_inicio);
  const termino = texto(x.hora_termino);
  if (!HORA.test(inicio)) errores[clave('hora_inicio')] = pre + 'la hora de inicio no es válida. Usa el formato HH:MM, por ejemplo 20:15.';
  if (!HORA.test(termino)) errores[clave('hora_termino')] = pre + 'la hora de término no es válida. Usa el formato HH:MM, por ejemplo 22:40.';
  else if (inicio && inicio === termino) errores[clave('hora_termino')] = pre + 'la hora de término no puede ser igual a la de inicio.';

  let nOt = null;
  if (x.n_ot !== undefined && x.n_ot !== null && texto(String(x.n_ot)) !== '') {
    nOt = texto(String(x.n_ot));
    if (!OT.test(nOt)) errores[clave('n_ot')] = pre + 'el N° de OT tiene 9 dígitos, por ejemplo 111254880. Corrígelo o déjalo vacío.';
  }
  return { equipo, equipo_actividad: sub, detalle_realizado: detalle, hora_inicio: inicio, hora_termino: termino, n_ot: nOt };
}

function validar(body) {
  const b = (body && typeof body === 'object' && !Array.isArray(body)) ? body : {};
  const errores = {};

  const area = texto(b.area);
  if (!area) errores.area = 'Falta el área del trabajo.';
  else if (area.length > 80) errores.area = 'El área puede tener hasta 80 caracteres.';

  const fecha = texto(b.fecha_turno);
  if (!fechaValida(fecha)) errores.fecha_turno = 'La fecha del turno no es válida. Usa el formato AAAA-MM-DD, por ejemplo 2026-11-20.';

  const turno = texto(b.turno);
  if (turno !== 'día' && turno !== 'noche') errores.turno = 'El turno debe ser «día» o «noche».';

  // Actividades. Un envío con el formato antiguo (una actividad suelta, de un teléfono que guardó un
  // pendiente antes de esta versión) se convierte en un reporte de una actividad.
  let crudas = b.actividades;
  if (crudas === undefined && (b.equipo_actividad !== undefined || b.hora_inicio !== undefined)) {
    crudas = [{ equipo: b.equipo, equipo_actividad: b.equipo_actividad, detalle_realizado: b.detalle_realizado,
      hora_inicio: b.hora_inicio, hora_termino: b.hora_termino, n_ot: b.n_ot }];
  }
  let actividades = [];
  if (!Array.isArray(crudas) || crudas.length === 0) errores.actividades = 'El reporte debe tener al menos una actividad.';
  else if (crudas.length > MAX_ACTIVIDADES) errores.actividades = 'Un reporte puede tener hasta ' + MAX_ACTIVIDADES + ' actividades. Envía las demás en otro reporte.';
  else actividades = crudas.map((a, i) => validarActividad(a, i + 1, errores));

  const obs = texto(b.observaciones);
  if (obs.length > 2000) errores.observaciones = 'Las observaciones pueden tener hasta 2000 caracteres.';

  const trab = entero(b.n_trabajadores);
  if (trab === null || trab < 1 || trab > 50) errores.n_trabajadores = 'El N° de trabajadores es un número entero entre 1 y 50.';

  const traslado = b.min_traslado === undefined || b.min_traslado === '' ? 0 : entero(b.min_traslado);
  if (traslado === null || traslado < 0 || traslado > 600) errores.min_traslado = 'El tiempo de traslado son minutos enteros, entre 0 y 600.';

  const espera = b.min_espera_bloqueo === undefined || b.min_espera_bloqueo === '' ? 0 : entero(b.min_espera_bloqueo);
  if (espera === null || espera < 0 || espera > 600) errores.min_espera_bloqueo = 'El tiempo de espera de bloqueo son minutos enteros, entre 0 y 600.';

  // Código único que el teléfono le pone a cada reporte: si llega dos veces, se guarda una sola.
  const idEnvio = texto(b.id_envio);
  if (idEnvio && !ID_ENVIO.test(idEnvio)) errores.id_envio = 'El código del envío no es válido.';

  // Firma de quien entrega (imagen PNG). Los pendientes guardados antes de esta versión llegan sin firma.
  let firma = null;
  if (b.firma !== undefined && b.firma !== null && b.firma !== '') {
    firma = typeof b.firma === 'string' ? b.firma : '';
    if (!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(firma)) errores.firma = 'La firma no llegó bien. Vuelve a firmar.';
    else if (firma.length > MAX_FIRMA) errores.firma = 'La firma es demasiado grande. Límpiala y vuelve a firmar.';
  }

  if (Object.keys(errores).length) return { errores, datos: null };

  // La duración y las horas hombre las calcula el servidor (y la base de nuevo); no se confía en el teléfono.
  const dur = actividades.reduce((s, a) => s + duracion(a.hora_inicio, a.hora_termino), 0);
  const horasHombre = Math.round(((dur + traslado + espera) * trab) / 60 * 10) / 10;

  return {
    errores,
    datos: {
      area, equipo: equiposDe(actividades), fecha_turno: fecha, turno,
      observaciones: obs || null, n_trabajadores: trab, min_traslado: traslado, min_espera_bloqueo: espera,
      id_envio: idEnvio || null, firma, actividades,
      duracion_min: dur, horas_hombre: horasHombre
    }
  };
}

// Cambios sobre un reporte ya guardado (PATCH): recibir, editar los N° de OT, anular o editar sus datos.
// ots: { "<id_actividad>": "111254880" | "" }  ("" deja la OT vacía)
// editar: { motivo, datos: { area, fecha_turno, turno, observaciones, n_trabajadores, min_traslado, min_espera_bloqueo,
//           actividades: [{ id_actividad, equipo, equipo_actividad, detalle_realizado, hora_inicio, hora_termino }] } }
function validarAccion(body) {
  const b = (body && typeof body === 'object' && !Array.isArray(body)) ? body : {};
  const errores = {};
  const accion = texto(b.accion);
  if (!['recibir', 'editar_ot', 'anular', 'editar'].includes(accion)) {
    errores.accion = 'La acción debe ser «recibir», «editar_ot», «anular» o «editar».';
    return { errores, datos: null };
  }
  const datos = { accion };
  if (accion === 'recibir' || accion === 'editar_ot') {
    const ots = {};
    const crudo = b.ots === undefined || b.ots === null ? {} : b.ots;
    if (typeof crudo !== 'object' || Array.isArray(crudo)) {
      errores.ots = 'Los N° de OT no llegaron bien.';
    } else {
      Object.keys(crudo).forEach((k) => {
        const v = crudo[k] === null || crudo[k] === undefined ? '' : texto(String(crudo[k]));
        if (!/^\d{1,15}$/.test(k)) errores.ots = 'Los N° de OT no llegaron bien.';
        else if (v && !OT.test(v)) errores['ot_' + k] = 'El N° de OT tiene 9 dígitos, por ejemplo 111254880. Corrígelo o déjalo vacío.';
        else ots[k] = v;
      });
      if (accion === 'editar_ot' && !Object.keys(crudo).length) errores.ots = 'No hay N° de OT para guardar.';
    }
    datos.ots = ots;
  }
  if (accion === 'anular') {
    const motivo = texto(b.motivo);
    if (motivo.length < 5) errores.motivo = 'Escribe el motivo de la anulación (al menos 5 caracteres), por ejemplo «Lo envié dos veces».';
    else if (motivo.length > 300) errores.motivo = 'El motivo puede tener hasta 300 caracteres.';
    datos.motivo = motivo;
  }
  if (accion === 'editar') {
    const motivo = texto(b.motivo);
    if (motivo.length < 5) errores.motivo = 'Escribe por qué se cambia (al menos 5 caracteres), por ejemplo «El capataz informó otra hora de término».';
    else if (motivo.length > 300) errores.motivo = 'El motivo puede tener hasta 300 caracteres.';
    datos.motivo = motivo;
    const d = (b.datos && typeof b.datos === 'object' && !Array.isArray(b.datos)) ? b.datos : {};
    const crudas = Array.isArray(d.actividades) ? d.actividades : [];
    // Mismas reglas que al crear: se reutiliza la validación del reporte completo.
    const r = validar(Object.assign({}, d, { actividades: crudas.map((a) => Object.assign({}, a, { n_ot: undefined })), firma: undefined, id_envio: undefined }));
    Object.assign(errores, r.errores);
    const ids = crudas.map((a) => (a && /^\d{1,15}$/.test(String(a.id_actividad)) ? String(a.id_actividad) : null));
    if (ids.some((x) => !x) || new Set(ids).size !== ids.length) errores.actividades = 'Las actividades no llegaron bien.';
    if (r.datos && !errores.actividades) {
      datos.cambios = {
        area: r.datos.area, fecha_turno: r.datos.fecha_turno, turno: r.datos.turno, observaciones: r.datos.observaciones || '',
        n_trabajadores: r.datos.n_trabajadores, min_traslado: r.datos.min_traslado, min_espera_bloqueo: r.datos.min_espera_bloqueo,
        actividades: r.datos.actividades.map((a, i) => ({ id_actividad: ids[i], equipo: a.equipo, equipo_actividad: a.equipo_actividad,
          detalle_realizado: a.detalle_realizado, hora_inicio: a.hora_inicio, hora_termino: a.hora_termino }))
      };
    }
  }
  if (Object.keys(errores).length) return { errores, datos: null };
  return { errores, datos };
}

// Catálogo de áreas, equipos y sub equipos.
const TIPOS_CATALOGO = ['area', 'equipo', 'sub'];
function validarCatalogo(body, esCambio) {
  const b = (body && typeof body === 'object' && !Array.isArray(body)) ? body : {};
  const errores = {};
  const datos = {};
  if (!esCambio || b.nombre !== undefined) {
    const nombre = texto(b.nombre).replace(/\s+/g, ' ');
    if (!nombre) errores.nombre = 'Escribe el nombre.';
    else if (nombre.length > 80) errores.nombre = 'El nombre puede tener hasta 80 caracteres.';
    datos.nombre = nombre;
  }
  if (!esCambio) {
    const tipo = texto(b.tipo);
    if (!TIPOS_CATALOGO.includes(tipo)) errores.tipo = 'El tipo debe ser «area», «equipo» o «sub».';
    datos.tipo = tipo;
    if (tipo === 'area') datos.padre = null;
    else {
      const padre = entero(b.padre);
      if (padre === null) errores.padre = tipo === 'equipo' ? 'Elige el área del equipo.' : 'Elige el equipo del sub equipo.';
      datos.padre = padre;
    }
  } else if (b.activo !== undefined) {
    if (typeof b.activo !== 'boolean') errores.activo = '«activo» debe ser verdadero o falso.';
    datos.activo = b.activo;
  }
  if (esCambio && !Object.keys(datos).length) errores.cambio = 'No hay nada que cambiar.';
  if (Object.keys(errores).length) return { errores, datos: null };
  return { errores, datos };
}

module.exports = { validar, validarAccion, validarCatalogo, MAX_ACTIVIDADES };
