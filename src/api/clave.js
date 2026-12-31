'use strict';
/* POST /api/clave: la persona con sesión cambia su propia contraseña.
   Cuerpo: { actual, nueva }. Se confirma la contraseña actual con Supabase y se cambia con una sesión recién
   iniciada (así Supabase no pide volver a autenticarse). Devuelve la sesión nueva para que el navegador la use.
   Este servidor no guarda contraseñas: solo las pasa a Supabase. */
const { llamar, ErrorHttp, ErrorServicio } = require('./_supa');
const { usuarioDe } = require('./_usuario');

const MIN = 8;

function cuerpo(req) {
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
  return b && typeof b === 'object' && !Array.isArray(b) ? b : {};
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'metodo_no_permitido', mensaje: 'Este servicio solo recibe POST.' });
  }
  try {
    const u = await usuarioDe(req);
    const b = cuerpo(req);
    const actual = typeof b.actual === 'string' ? b.actual : '';
    const nueva = typeof b.nueva === 'string' ? b.nueva : '';
    const errores = {};
    if (!actual) errores.actual = 'Escribe tu contraseña actual.';
    if (nueva.length < MIN) errores.nueva = 'La contraseña nueva debe tener al menos ' + MIN + ' caracteres.';
    else if (nueva.length > 72) errores.nueva = 'La contraseña nueva puede tener hasta 72 caracteres.';
    else if (nueva === actual) errores.nueva = 'La contraseña nueva debe ser distinta de la actual.';
    if (Object.keys(errores).length) return res.status(400).json({ error: 'validacion', mensaje: Object.values(errores).join(' '), errores });
    if (!u.email) throw new ErrorServicio('La cuenta no tiene correo');

    // 1) ¿La contraseña actual es correcta?
    const s = await llamar('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: u.email, password: actual } });
    if (s.status === 400 || s.status === 401) {
      return res.status(400).json({ error: 'validacion', mensaje: 'La contraseña actual no es correcta.', errores: { actual: 'La contraseña actual no es correcta.' } });
    }
    if (s.status === 429) return res.status(429).json({ error: 'demasiados_intentos', mensaje: 'Demasiados intentos seguidos. Espera un minuto y vuelve a intentar.' });
    if (s.status !== 200 || !s.datos || !s.datos.access_token) throw new ErrorServicio('Auth respondió ' + s.status);

    // 2) Cambiarla con esa sesión recién iniciada.
    const r = await llamar('/auth/v1/user', { method: 'PUT', body: { password: nueva }, token: s.datos.access_token });
    if (r.status !== 200) {
      const cod = (r.datos && (r.datos.error_code || r.datos.code)) || '';
      let msg = null;
      if (cod === 'weak_password') msg = 'Supabase considera débil esa contraseña. Usa una más larga, con letras y números.';
      else if (cod === 'same_password') msg = 'La contraseña nueva debe ser distinta de la actual.';
      else if (String(cod).indexOf('reauth') >= 0) msg = 'Supabase pide confirmar la identidad para cambiar la contraseña. Pide al administrador que la cambie.';
      if (msg) return res.status(400).json({ error: 'validacion', mensaje: msg, errores: { nueva: msg } });
      throw new ErrorServicio('Auth respondió ' + r.status + ' al cambiar la contraseña');
    }
    // La sesión anterior de este navegador se cierra; queda la nueva.
    await llamar('/auth/v1/logout?scope=local', { method: 'POST', token: u.token }).catch(() => null);
    const d = s.datos;
    return res.status(200).json({
      mensaje: 'Contraseña cambiada.',
      access_token: d.access_token,
      refresh_token: d.refresh_token,
      expires_at: d.expires_at || Math.floor(Date.now() / 1000) + (d.expires_in || 3600),
      usuario: { id: u.id, nombre: u.nombre, rol: u.rol, cargo: u.cargo, empresa: u.empresa }
    });
  } catch (e) {
    if (e instanceof ErrorHttp) return res.status(e.estado).json({ error: e.codigo, mensaje: e.message });
    console.error('[clave] ' + e.message);
    return res.status(503).json({ error: 'servicio_no_disponible', mensaje: 'No pudimos conectar con el sistema. No es un error tuyo: reintenta en un momento.' });
  }
};
