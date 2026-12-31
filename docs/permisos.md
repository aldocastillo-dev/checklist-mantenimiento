# Permisos · ReporteMtto

Avance 8, Parte B: quién entra al sistema, qué puede hacer cada rol con el checklist y dónde se guardan las claves. Las reglas de los datos están en [robustecimiento.md](robustecimiento.md).

## Matriz de roles y permisos

| Rol (arquetipo) | Crear | Consultar | Actualizar (recibir y N° de OT) | Dar de baja (anular) |
|---|---|---|---|---|
| **Supervisor o capataz** (quien registra) | **Solo los propios** · entrega los trabajos de su turno y el checklist queda a su nombre | **Solo los propios** · ve el estado de lo que envió; lo de otros supervisores no le corresponde | **Ninguno** · recibir y completar la OT es tarea del programador | **Solo los propios, mientras estén enviados** · corrige su propio error antes de que el programador lo tome; después, se lo pide a él |
| **Programador** (quien resuelve) | **Ninguno** · no ejecuta trabajos en terreno | **Todos** · necesita la bandeja completa para cargar las horas en SAP | **Todos** · recibe el checklist y completa o corrige el N° de OT | **Todos, con motivo** · anula duplicados o checklists ingresados por error, y queda registrado quién y por qué |
| **Planificador** (quien supervisa) | **Ninguno** | **Todos** · revisa el avance de los trabajos | **Ninguno** · solo consulta | **Ninguno** |
| **Administrador** (quien administra) | Fuera de la app | Fuera de la app | Fuera de la app | **Nadie borra** · crea las cuentas y asigna los roles desde Supabase. Ni él puede borrar un checklist: la base lo impide |

**Versión final (mejoras previas al Avance 9):**
- **Actividades:** siguen los permisos de su checklist. Quien crea el checklist agrega sus actividades **solo en la misma operación** en que lo crea: después, un checklist enviado no gana actividades nuevas. El N° de OT de cada actividad lo cambia solo el programador, mientras el checklist esté enviado o recibido.
- **Catálogo de áreas, equipos y sub equipos:** todos los que iniciaron sesión lo leen (lo necesitan para llenar el checklist). Solo el **programador** agrega, renombra, quita o reactiva. Nadie lo borra: «quitar» lo desactiva.
- **Documento para imprimir:** lo puede sacar cualquiera que pueda ver el checklist (el supervisor el suyo; el programador y el planificador, todos).

**Mejoras del programador (enero de 2027):**
- **Editar los datos de un checklist** (cabecera y actividades): solo el **programador**, mientras esté enviado o recibido, con motivo obligatorio. La base lo revisa tres veces: la función `editar_reporte` exige el rol, un trigger rechaza que otro rol cambie esas columnas aunque mande la petición directo, y las políticas RLS siguen decidiendo qué filas ve cada uno.
- **Historial de cambios** (tabla `cambios`): lo escriben solo los triggers de la base; nadie lo inserta, cambia ni borra. Lo ve quien puede ver el checklist (el supervisor, el de sus checklists). También anota los cambios de N° de OT.
- **Resumen de HH y exportar a Excel:** programador y planificador, con los checklists que ya pueden ver. No dan acceso a nada nuevo.
- **Cambiar la propia contraseña:** todos los roles, solo la suya y conociendo la actual.

En la aplicación hay **dos cuentas de prueba**, con datos ficticios: un supervisor y un programador. El planificador está definido en la base y en las políticas, pero sin cuenta de prueba. Las credenciales se envían por correo a la profesora y **no están en el repositorio**.

## Denegación por defecto

Cada acción pasa por tres revisiones. Si cualquiera dice que no, no ocurre.

1. **La pantalla.** Sin sesión, cualquier dirección interna lleva a «Iniciar sesión». Cada rol ve solo sus pantallas y sus botones. **Ocultar un botón no es el permiso**: es solo para orientar.
2. **El servidor** (`src/api/_usuario.js` y `src/api/checklists.js`).
   - En cada petición confirma con Supabase que el token es válido y lee el rol del usuario en la tabla `perfiles`.
   - Sin token: 401. Sin rol asignado: 403.
   - Antes de cada acción revisa el rol y si el checklist es de la persona. Por ejemplo: «Tu rol (Supervisor) no permite recibir checklists» (403). Un checklist ajeno responde 404, igual que uno que no existe.
3. **La base de datos (RLS).** El servidor entra a la base **con el token de la persona**, no con la clave secreta. Así las políticas de abajo deciden qué filas puede ver y cambiar. Aunque alguien se salte el servidor y llame directo a Supabase, la base no lo deja.
   - Además, quien no inició sesión (`anon`) no tiene ningún permiso sobre las tablas.
   - Un usuario con sesión solo puede tocar las columnas permitidas: no puede escribir su autor, las horas hombre, ni quién recibió o anuló.

**Claves**
- El servidor usa dos variables de entorno, guardadas en Vercel: `SUPABASE_URL` y `SUPABASE_PUBLISHABLE_KEY`. Esta última es la clave **pública**: sola no da acceso a nada, porque las tablas solo responden a usuarios con sesión y según su rol.
- La clave **secreta** (la que se salta las reglas) **ya no la usa la aplicación**. Se borra de Vercel al publicar esta versión y queda solo para el administrador en el panel de Supabase.
- `.env.example` tiene solo los nombres y `.gitignore` excluye `.env`.
- Las contraseñas las revisa Supabase. El servidor no las guarda ni las registra.

## Políticas de acceso (RLS)

Están en `supabase/schema.sql`, activadas en las dos tablas de la acción: `checklists` y `perfiles`.

```sql
-- Rol del usuario que hace la petición. "security definer" para poder leerlo dentro de las políticas.
create or replace function public.mi_rol() returns text
language sql stable security definer set search_path = ''
as $$ select rol from public.perfiles where id = auth.uid() $$;

------------------------------------------------------------------------------------------------
-- 4. Permisos: denegar por defecto
------------------------------------------------------------------------------------------------
alter table public.checklists enable row level security;
alter table public.perfiles  enable row level security;

-- Se quita todo y se da solo lo necesario. Quien no inició sesión (anon) no tiene nada.
revoke all on table public.checklists from anon, authenticated;
revoke all on table public.perfiles  from anon, authenticated;
revoke all on function public.mi_rol() from public, anon;
grant usage on schema public to authenticated;
grant execute on function public.mi_rol() to authenticated;

grant select on public.checklists to authenticated;
-- Al crear, la persona no elige su autor, su estado ni las horas: los pone la base.
grant insert (area, equipo, equipo_actividad, fecha_turno, turno, hora_inicio, hora_termino, n_ot,
              detalle_realizado, observaciones, n_trabajadores, min_traslado, min_espera_bloqueo, cargo, id_envio)
  on public.checklists to authenticated;
-- Al actualizar, solo se puede tocar el estado, el N° de OT y el motivo de anulación.
grant update (estado, n_ot, motivo_anulacion) on public.checklists to authenticated;
grant select on public.perfiles to authenticated;

-- Políticas de checklists (RLS)
drop policy if exists checklists_ver on public.checklists;
create policy checklists_ver on public.checklists for select to authenticated
  using (creado_por = auth.uid() or public.mi_rol() in ('programador', 'planificador'));

drop policy if exists checklists_crear on public.checklists;
create policy checklists_crear on public.checklists for insert to authenticated
  with check (public.mi_rol() in ('supervisor', 'capataz') and creado_por = auth.uid() and estado = 'enviado');

drop policy if exists checklists_programador_actualiza on public.checklists;
create policy checklists_programador_actualiza on public.checklists for update to authenticated
  using (public.mi_rol() = 'programador' and estado in ('enviado', 'recibido'))
  with check (public.mi_rol() = 'programador' and estado in ('enviado', 'recibido', 'anulado'));

drop policy if exists checklists_supervisor_anula on public.checklists;
create policy checklists_supervisor_anula on public.checklists for update to authenticated
  using (public.mi_rol() in ('supervisor', 'capataz') and creado_por = auth.uid() and estado = 'enviado')
  with check (creado_por = auth.uid() and estado = 'anulado');

-- Sin política de borrado: nadie puede borrar.

-- Políticas de perfiles (RLS): cada uno ve el suyo; programador y planificador ven los nombres de todos.
drop policy if exists perfiles_ver on public.perfiles;
create policy perfiles_ver on public.perfiles for select to authenticated
  using (id = auth.uid() or public.mi_rol() in ('programador', 'planificador'));
-- Sin políticas de alta ni cambio: los perfiles los crea el administrador desde Supabase.
```

Reglas que la base aplica sola (`supabase/schema.sql`, sección 3):
- Calcula la duración y las horas hombre.
- Anota quién y cuándo recibió o anuló.
- Solo deja al programador cambiar el N° de OT.
- Impide borrar checklists: la baja es lógica.

**Cómo verificamos que las políticas restringen de verdad.** Ejecutamos el mismo `schema.sql` en un PostgreSQL real y probamos 34 casos, entrando como cada rol. Ejemplos:
- Un usuario sin sesión no lee nada.
- El supervisor no ve el checklist del capataz cambiando el número.
- El supervisor no puede inventar horas hombre ni crear a nombre de otro.
- Un anulado no se puede reactivar.
- Ni siquiera el administrador puede borrar.

Los 34 pasaron.

## Pruebas de rotura

Cada prueba se hizo con las dos cuentas de prueba: supervisor (Juan Pérez) y programador (Ana Rojas).

| Prueba | Resultado | Minuto del video |
|---|---|---|
| **1. Acceder a una dirección interna sin haber iniciado sesión** (abrir `…/#/lista` en una ventana de incógnito; pedir `/api/checklists` sin token) | La pantalla lleva a «Iniciar sesión». La API responde 401 «Inicia sesión para continuar». La base, sin token, responde «permission denied». **Pasa.** | 0:07 |
| **2. Solicitar el registro de otro usuario modificando el identificador en la dirección** (el supervisor abre `#/ver/1`, un checklist que no es suyo) | «No encontrado: ese checklist no existe o no tienes acceso a él». La API responde 404 y la base no devuelve la fila. **Pasa.** | 0:33 |
| **3. Ejecutar una acción no permitida para el rol sin utilizar la interfaz** (el supervisor manda «recibir» desde la consola del navegador; el programador manda «crear»; el supervisor llama directo a Supabase con su token para anular un checklist ajeno) | El servidor responde 403 «Tu rol (Supervisor) no permite recibir checklists» y 403 «Tu rol (Programador) no permite crear checklists». Directo a Supabase, RLS devuelve una lista vacía y la fila no cambia. **Pasa.** | 0:52 (y 1:12, la misma acción con el programador sí funciona) |
| **4. Revisar el repositorio, incluido su historial, en busca de credenciales expuestas** (búsqueda de claves `sb_secret_`, JWT `eyJhbGci`, contraseñas y archivos `.env` en todos los commits) | No hay claves ni contraseñas en el código, en `.env.example` ni en el historial. `.env` está en `.gitignore`. **Pasa.** | 1:29 |

Las pruebas 1 a 3 las corrimos primero en una prueba automática con dos cuentas (25-11-2026, todas pasan). Después las repetimos el **28-11-2026** en la versión publicada en Vercel (vista previa de la rama `dev`, con la base real en Supabase), y quedaron en el video.

Evidencia, además del video:
- [registro ajeno: «No encontrado»](img/av8/08-registro-ajeno.png)
- [consola: 403 «Tu rol (Supervisor) no permite recibir checklists»](img/av8/12-consola-403-supervisor.png)
- [el programador sí recibe](img/av8/10-recibido-folio24.png)

Otra prueba que hicimos sin querer: al tratar de cambiar la empresa de un perfil desde el editor SQL de Supabase con el rol `authenticated`, la base respondió «permission denied for table perfiles». Ningún usuario puede cambiarse su propio rol ni sus datos.

**Video de las pruebas:** [ReporteMtto · Avance 8 · Pruebas de permisos](https://drive.google.com/file/d/1zx30zcUWArH9PtxbNA_qnzs5N7kAJwaV/view?usp=sharing) (1:49, con las dos cuentas de prueba; narración con texto a voz de Clipchamp a partir de un guion escrito por el equipo).


## Versión final: políticas de actividades y catálogo

Mismo principio que arriba: se quita todo y se da solo lo necesario. Extracto de `supabase/schema.sql`:

```sql
-- Actividades: se ven si se ve su checklist
create policy actividades_ver on public.actividades for select to authenticated
  using (exists (select 1 from public.checklists c where c.id_checklist = actividades.id_checklist));

-- Se agregan solo en la misma operación que crea el checklist propio (creado_en = now())
create policy actividades_crear on public.actividades for insert to authenticated
  with check (public.mi_rol() in ('supervisor', 'capataz') and exists (
    select 1 from public.checklists c
     where c.id_checklist = actividades.id_checklist and c.creado_por = auth.uid()
       and c.estado = 'enviado' and c.creado_en = now()));

-- El programador completa la OT mientras el checklist esté enviado o recibido
create policy actividades_programador_ot on public.actividades for update to authenticated
  using (public.mi_rol() = 'programador' and exists (
    select 1 from public.checklists c where c.id_checklist = actividades.id_checklist and c.estado in ('enviado', 'recibido')))
  with check (public.mi_rol() = 'programador');

-- Catálogo: todos lo leen; solo el programador lo cambia; nadie lo borra (trigger)
create policy catalogo_ver on public.catalogo for select to authenticated using (true);
create policy catalogo_programador_crea on public.catalogo for insert to authenticated with check (public.mi_rol() = 'programador');
create policy catalogo_programador_cambia on public.catalogo for update to authenticated
  using (public.mi_rol() = 'programador') with check (public.mi_rol() = 'programador');
```

Columnas que cada uno puede escribir: en `actividades`, al crear, solo los datos de la línea (`grant insert (...)`), y al actualizar, solo `n_ot`. En `catalogo`, al crear, `tipo`, `padre` y `nombre`; al actualizar, `nombre` y `activo`. Crear un checklist y recibirlo pasan por dos funciones de la base (`crear_reporte` y `recibir_reporte`) que corren **con los permisos de quien llama** (`security invoker`), así que las mismas políticas se aplican adentro.

**Pruebas (PostgreSQL real, entrando como cada rol):** las 34 del Avance 8 siguen pasando. Además, 15 nuevas:
- el supervisor crea un checklist con 2 actividades y la base calcula la duración total y las horas hombre;
- el mismo envío dos veces no crea otro;
- el programador no crea checklists;
- un checklist sin actividades se rechaza, y una actividad con hora de inicio igual a la de término se rechaza junto con todo el checklist (todo o nada);
- el supervisor no puede agregar actividades a un checklist ya enviado, ni cambiar la OT de una actividad suya;
- el capataz no ve las actividades del supervisor, y el planificador las ve pero no recibe;
- el programador recibe y guarda la OT de una actividad; recibir de nuevo da conflicto (409);
- el supervisor no agrega al catálogo; el programador sí; la base no deja colgar un sub equipo de un área ni repetir un nombre (sin importar mayúsculas);
- nadie borra actividades ni elementos del catálogo, y quien no inició sesión no lee el catálogo;
- en un checklist anulado, el programador ya no cambia las OT.
