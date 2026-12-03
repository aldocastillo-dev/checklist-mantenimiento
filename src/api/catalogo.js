'use strict';
/* /api/catalogo  (áreas → equipos → sub equipos)
   GET              → todo el catálogo (activos e inactivos), para cualquier rol con sesión
   POST             → agrega un área, un equipo o un sub equipo (solo el programador)
   PATCH ?id=N      → renombra, quita (activo=false) o reactiva (activo=true) (solo el programador)
   Nada se borra: los reportes guardan el nombre como texto, así que quitar algo del catálogo no cambia los reportes antiguos. */
const { validarCatalogo } = require('./_validar');
const { db, ErrorHttp } = require('./_supa');
const { usuarioDe } = require('./_usuario');

const NOMBRE_TIPO = { area: 'el área', equipo: 'el equipo', sub: 'el sub equipo' };

function cuerpo(req) {
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
  return b;
}
function idDe(req) {
  const q = req.query && req.query.id !== undefined ? req.query.id : new URL(req.url, 'http://x').searchParams.get('id');
  return /^\d{1,15}$/.test(String(q || '')) ? String(q) : null;
}
function soloProgramador(u) {
  if (u.rol !== 'programador') throw new ErrorHttp(403, 'sin_permiso', 'Tu rol (' + u.cargo + ') no permite cambiar el catálogo. Solo el programador lo administra.');
}
const repetido = (nombre) => new ErrorHttp(409, 'repetido', 'Ya existe «' + nombre + '» en esa lista. Si estaba quitado, reactívalo.');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (!['GET', 'POST', 'PATCH'].includes(req.method)) {
      res.setHeader('Allow', 'GET, POST, PATCH');
      return res.status(405).json({ error: 'metodo_no_permitido', mensaje: 'Método no permitido.' });
    }
    const u = await usuarioDe(req);
    if (req.method === 'GET') {
      const filas = await db('catalogo?select=id,tipo,padre,nombre,activo&order=nombre.asc', { token: u.token });
      return res.status(200).json({ catalogo: filas || [] });
    }

    soloProgramador(u);
    const esCambio = req.method === 'PATCH';
    const id = esCambio ? idDe(req) : null;
    if (esCambio && !id) throw new ErrorHttp(404, 'no_encontrado', 'Ese elemento del catálogo no existe.');
    const { errores, datos } = validarCatalogo(cuerpo(req), esCambio);
    if (!datos) return res.status(400).json({ error: 'validacion', mensaje: Object.values(errores).join(' '), errores });

    try {
      if (!esCambio) {
        if (datos.padre !== null) {
          const pad = await db('catalogo?select=id,tipo&id=eq.' + datos.padre, { token: u.token });
          const esperado = datos.tipo === 'equipo' ? 'area' : 'equipo';
          if (!pad || !pad[0] || pad[0].tipo !== esperado) {
            return res.status(400).json({ error: 'validacion', mensaje: datos.tipo === 'equipo' ? 'Elige un área válida.' : 'Elige un equipo válido.', errores: { padre: 'padre' } });
          }
        }
        const nuevas = await db('catalogo', { method: 'POST', body: datos, token: u.token, prefer: 'return=representation' });
        return res.status(201).json({ item: nuevas[0], mensaje: 'Se agregó ' + NOMBRE_TIPO[datos.tipo] + ' «' + datos.nombre + '».' });
      }
      const filas = await db('catalogo?id=eq.' + id, { method: 'PATCH', body: datos, token: u.token, prefer: 'return=representation' });
      if (!Array.isArray(filas) || !filas[0]) throw new ErrorHttp(404, 'no_encontrado', 'Ese elemento del catálogo no existe.');
      return res.status(200).json({ item: filas[0] });
    } catch (e) {
      if (e instanceof ErrorHttp && e.estado === 409) throw repetido(datos.nombre || '');
      throw e;
    }
  } catch (e) {
    if (e instanceof ErrorHttp) return res.status(e.estado).json({ error: e.codigo, mensaje: e.message });
    console.error('[catalogo] ' + e.message);
    return res.status(503).json({ error: 'servicio_no_disponible', mensaje: 'No pudimos conectar con el sistema. No es un error tuyo: reintenta en un momento.' });
  }
};
