-- Base de datos de ReporteMtto (versión final, Avance 9). Pegar TODO y ejecutar en Supabase: SQL Editor -> New query -> Run.
-- En el SQL Editor, el rol de arriba a la derecha debe ser «postgres».
-- Se puede ejecutar más de una vez: crea lo que falta y actualiza las reglas sin borrar datos.
-- Tablas: checklists (la cabecera del reporte: área, fecha, turno, quién entrega, firma, horas),
-- actividades (las líneas de la tabla «Evaluación de las actividades ejecutadas»), catalogo (áreas, equipos y
-- sub equipos que administra el programador) y perfiles (el rol de cada usuario).

------------------------------------------------------------------------------------------------
-- 1. Tabla de checklists
------------------------------------------------------------------------------------------------
create table if not exists public.checklists (
  id_checklist       bigint generated always as identity primary key,
  area               text    not null check (char_length(area) between 1 and 80),
  equipo             text    not null check (char_length(equipo) between 1 and 80),
  equipo_actividad   text    not null check (char_length(equipo_actividad) between 1 and 120),
  fecha_turno        date    not null,
  turno              text    not null check (turno in ('día', 'noche')),
  hora_inicio        time    not null,
  hora_termino       time    not null,
  n_ot               text    check (n_ot ~ '^[0-9]{9}$'),
  detalle_realizado  text    not null check (char_length(btrim(detalle_realizado)) between 1 and 2000),
  observaciones      text    check (char_length(observaciones) <= 2000),
  n_trabajadores     integer not null check (n_trabajadores between 1 and 50),
  min_traslado       integer not null default 0 check (min_traslado between 0 and 600),
  min_espera_bloqueo integer not null default 0 check (min_espera_bloqueo between 0 and 600),
  duracion_min       integer not null default 0 check (duracion_min between 0 and 1439),
  horas_hombre       numeric(6,1) not null default 0 check (horas_hombre >= 0),
  cargo              text    not null check (cargo in ('Supervisor', 'Capataz')),
  estado             text    not null default 'enviado',
  creado_en          timestamptz not null default now(),
  id_envio           text    unique check (id_envio ~ '^[A-Za-z0-9-]{8,64}$')
);

-- Columnas que se agregaron después (no hace nada si ya existen).
alter table public.checklists add column if not exists id_envio text unique check (id_envio ~ '^[A-Za-z0-9-]{8,64}$');
alter table public.checklists add column if not exists creado_por uuid references auth.users (id) default auth.uid();
alter table public.checklists add column if not exists recibido_en timestamptz;
alter table public.checklists add column if not exists recibido_por uuid references auth.users (id);
alter table public.checklists add column if not exists anulado_en timestamptz;
alter table public.checklists add column if not exists anulado_por uuid references auth.users (id);
alter table public.checklists add column if not exists motivo_anulacion text;
-- Versión final: la firma de quien entrega (imagen PNG, dibujada en el teléfono).
alter table public.checklists add column if not exists firma text;
alter table public.checklists drop constraint if exists checklists_firma_check;
alter table public.checklists add constraint checklists_firma_check
  check (firma is null or (firma like 'data:image/png;base64,%' and char_length(firma) <= 200000));

-- Versión final: un reporte tiene varias actividades (tabla «actividades»). El equipo, el detalle, las horas y la OT
-- de cada línea pasan allá; en la cabecera quedan solo para los checklists antiguos.
alter table public.checklists alter column equipo_actividad  drop not null;
alter table public.checklists alter column hora_inicio       drop not null;
alter table public.checklists alter column hora_termino      drop not null;
alter table public.checklists alter column detalle_realizado drop not null;
-- El recuadro EQUIPO de la cabecera junta los equipos de todas las actividades.
alter table public.checklists drop constraint if exists checklists_equipo_check;
alter table public.checklists add constraint checklists_equipo_check check (char_length(equipo) between 1 and 200);
-- La duración del reporte es la suma de sus actividades: puede pasar de 24 h si hubo cuadrillas en paralelo.
alter table public.checklists drop constraint if exists checklists_duracion_min_check;
alter table public.checklists add constraint checklists_duracion_min_check check (duracion_min between 0 and 20000);

-- Estados del checklist (lista cerrada) y coherencia de la baja lógica.
alter table public.checklists drop constraint if exists checklists_estado_check;
alter table public.checklists add constraint checklists_estado_check
  check (estado in ('pendiente', 'enviado', 'recibido', 'anulado'));
alter table public.checklists drop constraint if exists checklists_motivo_check;
alter table public.checklists add constraint checklists_motivo_check
  check (motivo_anulacion is null or char_length(btrim(motivo_anulacion)) between 5 and 300);
alter table public.checklists drop constraint if exists checklists_anulado_check;
alter table public.checklists add constraint checklists_anulado_check
  check (estado <> 'anulado' or (motivo_anulacion is not null and anulado_en is not null));

------------------------------------------------------------------------------------------------
-- 2. Perfiles: el rol de cada usuario (lo asigna el administrador, nunca el propio usuario)
------------------------------------------------------------------------------------------------
create table if not exists public.perfiles (
  id      uuid primary key references auth.users (id) on delete cascade,
  nombre  text not null check (char_length(nombre) between 1 and 80),
  rol     text not null check (rol in ('supervisor', 'capataz', 'programador', 'planificador')),
  empresa text not null default '' check (char_length(empresa) <= 80)
);

-- Rol del usuario que hace la petición. "security definer" para poder leerlo dentro de las políticas.
create or replace function public.mi_rol() returns text
language sql stable security definer set search_path = ''
as $$ select rol from public.perfiles where id = auth.uid() $$;

------------------------------------------------------------------------------------------------
-- 2b. Actividades del reporte: las líneas de «Evaluación de las actividades ejecutadas»
------------------------------------------------------------------------------------------------
create table if not exists public.actividades (
  id_actividad      bigint generated always as identity primary key,
  id_checklist      bigint  not null references public.checklists (id_checklist),
  n                 integer not null check (n between 1 and 20),
  equipo            text    not null check (char_length(btrim(equipo)) between 1 and 80),
  equipo_actividad  text    not null check (char_length(btrim(equipo_actividad)) between 1 and 120),
  detalle_realizado text    not null check (char_length(btrim(detalle_realizado)) between 1 and 2000),
  hora_inicio       time    not null,
  hora_termino      time    not null check (hora_termino <> hora_inicio),
  duracion_min      integer not null default 0 check (duracion_min between 0 and 1439),
  n_ot              text    check (n_ot ~ '^[0-9]{9}$'),
  unique (id_checklist, n)
);

------------------------------------------------------------------------------------------------
-- 2c. Catálogo de áreas, equipos y sub equipos (lo administra el programador desde la app)
------------------------------------------------------------------------------------------------
create table if not exists public.catalogo (
  id        bigint generated always as identity primary key,
  tipo      text    not null check (tipo in ('area', 'equipo', 'sub')),
  padre     bigint  references public.catalogo (id),
  nombre    text    not null check (char_length(btrim(nombre)) between 1 and 80),
  activo    boolean not null default true,
  creado_en timestamptz not null default now(),
  check ((tipo = 'area') = (padre is null))
);
-- No se repite un nombre dentro del mismo padre (sin importar mayúsculas).
create unique index if not exists catalogo_unico on public.catalogo (coalesce(padre, 0), lower(btrim(nombre)));

------------------------------------------------------------------------------------------------
-- 3. Reglas que la base aplica sola en cada alta y cada cambio
------------------------------------------------------------------------------------------------
create or replace function public.checklists_reglas() returns trigger
language plpgsql set search_path = ''
as $$
declare n_act integer; suma integer;
begin
  -- La base calcula la duración y las horas hombre: no confía en lo que llegue.
  -- Reporte con actividades: suma de sus duraciones. Checklist antiguo: de la hora de inicio a la de término.
  select count(*), coalesce(sum(a.duracion_min), 0) into n_act, suma
    from public.actividades a where a.id_checklist = new.id_checklist;
  if n_act > 0 then
    new.duracion_min := suma;
  elsif new.hora_inicio is not null and new.hora_termino is not null then
    new.duracion_min := ((extract(epoch from new.hora_termino)::int - extract(epoch from new.hora_inicio)::int) / 60 + 1440) % 1440;
  else
    new.duracion_min := 0;
  end if;
  new.horas_hombre := round(((new.duracion_min + new.min_traslado + new.min_espera_bloqueo) * new.n_trabajadores)::numeric / 60, 1);

  if tg_op = 'UPDATE' then
    -- Solo el programador cambia el N° de OT (el administrador, desde Supabase, también puede).
    if new.n_ot is distinct from old.n_ot and auth.uid() is not null
       and coalesce(public.mi_rol(), '') <> 'programador' then
      raise exception 'Solo el programador puede cambiar el N° de OT' using errcode = '42501';
    end if;
    -- Quién y cuándo lo registra la base, no la persona.
    new.recibido_en := old.recibido_en;  new.recibido_por := old.recibido_por;
    new.anulado_en  := old.anulado_en;   new.anulado_por  := old.anulado_por;
    if new.estado = 'recibido' and old.estado <> 'recibido' then
      new.recibido_en := now(); new.recibido_por := auth.uid();
    end if;
    if new.estado = 'anulado' and old.estado <> 'anulado' then
      new.anulado_en := now(); new.anulado_por := auth.uid();
    end if;
    if new.estado <> 'anulado' then new.motivo_anulacion := old.motivo_anulacion; end if;
  end if;
  return new;
end $$;

drop trigger if exists checklists_reglas on public.checklists;
create trigger checklists_reglas before insert or update on public.checklists
  for each row execute function public.checklists_reglas();

-- No se borra nunca: la baja es lógica (estado «anulado»).
create or replace function public.checklists_sin_borrar() returns trigger
language plpgsql set search_path = ''
as $$ begin raise exception 'Los checklists no se borran: se anulan' using errcode = '42501'; end $$;
drop trigger if exists checklists_sin_borrar on public.checklists;
create trigger checklists_sin_borrar before delete on public.checklists
  for each row execute function public.checklists_sin_borrar();

-- Cada actividad: la base calcula su duración, y solo el programador cambia su N° de OT.
create or replace function public.actividades_reglas() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.duracion_min := ((extract(epoch from new.hora_termino)::int - extract(epoch from new.hora_inicio)::int) / 60 + 1440) % 1440;
  if tg_op = 'UPDATE' and new.n_ot is distinct from old.n_ot and auth.uid() is not null
     and coalesce(public.mi_rol(), '') <> 'programador' then
    raise exception 'Solo el programador puede cambiar el N° de OT' using errcode = '42501';
  end if;
  return new;
end $$;
drop trigger if exists actividades_reglas on public.actividades;
create trigger actividades_reglas before insert or update on public.actividades
  for each row execute function public.actividades_reglas();

-- Al agregar una actividad, la cabecera recalcula su duración y sus horas hombre (con las reglas de arriba).
-- «security definer»: el supervisor no tiene permiso para actualizar la cabecera; esta función solo toca esas dos cifras.
create or replace function public.actividades_totales() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  update public.checklists set duracion_min = duracion_min where id_checklist = new.id_checklist;
  return null;
end $$;
revoke all on function public.actividades_totales() from public, anon, authenticated;
drop trigger if exists actividades_totales on public.actividades;
create trigger actividades_totales after insert on public.actividades
  for each row execute function public.actividades_totales();

drop trigger if exists actividades_sin_borrar on public.actividades;
create trigger actividades_sin_borrar before delete on public.actividades
  for each row execute function public.checklists_sin_borrar();

-- Catálogo: un equipo cuelga de un área y un sub equipo de un equipo. Nada se borra: se desactiva.
create or replace function public.catalogo_reglas() returns trigger
language plpgsql set search_path = ''
as $$
declare tipo_padre text;
begin
  new.nombre := btrim(new.nombre);
  if new.padre is not null then
    select c.tipo into tipo_padre from public.catalogo c where c.id = new.padre;
    if tipo_padre is distinct from (case new.tipo when 'equipo' then 'area' when 'sub' then 'equipo' end) then
      raise exception 'Un equipo va dentro de un área, y un sub equipo dentro de un equipo' using errcode = '23514';
    end if;
  end if;
  if tg_op = 'UPDATE' then new.tipo := old.tipo; new.padre := old.padre; new.creado_en := old.creado_en; end if;
  return new;
end $$;
drop trigger if exists catalogo_reglas on public.catalogo;
create trigger catalogo_reglas before insert or update on public.catalogo
  for each row execute function public.catalogo_reglas();

create or replace function public.catalogo_sin_borrar() returns trigger
language plpgsql set search_path = ''
as $$ begin raise exception 'El catálogo no se borra: se desactiva' using errcode = '42501'; end $$;
drop trigger if exists catalogo_sin_borrar on public.catalogo;
create trigger catalogo_sin_borrar before delete on public.catalogo
  for each row execute function public.catalogo_sin_borrar();

------------------------------------------------------------------------------------------------
-- 3b. Operaciones completas (cada una es todo o nada)
------------------------------------------------------------------------------------------------
-- Crear un reporte con todas sus actividades. «security invoker»: corren las políticas RLS de quien llama.
-- Si el mismo envío llega dos veces (mismo id_envio), no crea otro: devuelve el folio del primero.
create or replace function public.crear_reporte(p jsonb) returns jsonb
language plpgsql security invoker set search_path = ''
as $$
declare
  v_id bigint; v_rep boolean := false; a jsonb; i integer := 0; r record;
  acts jsonb := p -> 'actividades';
begin
  if coalesce(public.mi_rol(), '') not in ('supervisor', 'capataz') then
    raise exception 'Solo el supervisor o el capataz crean reportes' using errcode = '42501';
  end if;
  if jsonb_typeof(acts) is distinct from 'array' or jsonb_array_length(acts) not between 1 and 20 then
    raise exception 'El reporte debe tener entre 1 y 20 actividades' using errcode = '23514';
  end if;

  insert into public.checklists (area, equipo, fecha_turno, turno, observaciones, n_trabajadores, min_traslado,
                                 min_espera_bloqueo, cargo, id_envio, firma)
  values (p ->> 'area', p ->> 'equipo', (p ->> 'fecha_turno')::date, p ->> 'turno', nullif(p ->> 'observaciones', ''),
          (p ->> 'n_trabajadores')::int, coalesce((p ->> 'min_traslado')::int, 0), coalesce((p ->> 'min_espera_bloqueo')::int, 0),
          case public.mi_rol() when 'supervisor' then 'Supervisor' else 'Capataz' end,   -- el cargo sale de la cuenta
          nullif(p ->> 'id_envio', ''), nullif(p ->> 'firma', ''))
  on conflict (id_envio) do nothing
  returning id_checklist into v_id;

  if v_id is null then                       -- ya estaba guardado
    select c.id_checklist into v_id from public.checklists c where c.id_envio = p ->> 'id_envio';
    if v_id is null then raise exception 'Ese código de envío ya se usó' using errcode = '23505'; end if;
    v_rep := true;
  else
    for a in select * from jsonb_array_elements(acts) loop
      i := i + 1;
      insert into public.actividades (id_checklist, n, equipo, equipo_actividad, detalle_realizado, hora_inicio, hora_termino, n_ot)
      values (v_id, i, a ->> 'equipo', a ->> 'equipo_actividad', a ->> 'detalle_realizado',
              (a ->> 'hora_inicio')::time, (a ->> 'hora_termino')::time, nullif(a ->> 'n_ot', ''));
    end loop;
  end if;

  select c.id_checklist, c.duracion_min, c.horas_hombre, c.estado into r from public.checklists c where c.id_checklist = v_id;
  return jsonb_build_object('folio', r.id_checklist, 'repetido', v_rep, 'duracion_min', r.duracion_min,
                            'horas_hombre', r.horas_hombre, 'estado', r.estado);
end $$;

-- Recibir un reporte y/o guardar los N° de OT de sus actividades ({"id_actividad": "111254880", ...}).
create or replace function public.recibir_reporte(p_id bigint, p_ots jsonb, p_recibir boolean) returns void
language plpgsql security invoker set search_path = ''
as $$
declare k text; v text;
begin
  if coalesce(public.mi_rol(), '') <> 'programador' then
    raise exception 'Solo el programador recibe reportes y completa las OT' using errcode = '42501';
  end if;
  for k, v in select * from jsonb_each_text(coalesce(p_ots, '{}'::jsonb)) loop
    update public.actividades set n_ot = nullif(v, '')
     where id_actividad = k::bigint and id_checklist = p_id;
  end loop;
  if p_recibir then
    update public.checklists set estado = 'recibido' where id_checklist = p_id and estado = 'enviado';
    if not found then raise exception 'El reporte cambió de estado' using errcode = 'PT409'; end if;
  end if;
end $$;

------------------------------------------------------------------------------------------------
-- 4. Permisos: denegar por defecto
------------------------------------------------------------------------------------------------
alter table public.checklists enable row level security;
alter table public.perfiles  enable row level security;
alter table public.actividades enable row level security;
alter table public.catalogo   enable row level security;

-- Se quita todo y se da solo lo necesario. Quien no inició sesión (anon) no tiene nada.
revoke all on table public.checklists from anon, authenticated;
revoke all on table public.perfiles  from anon, authenticated;
revoke all on table public.actividades from anon, authenticated;
revoke all on table public.catalogo   from anon, authenticated;
revoke all on function public.crear_reporte(jsonb) from public, anon;
revoke all on function public.recibir_reporte(bigint, jsonb, boolean) from public, anon;
grant execute on function public.crear_reporte(jsonb) to authenticated;
grant execute on function public.recibir_reporte(bigint, jsonb, boolean) to authenticated;
revoke all on function public.mi_rol() from public, anon;
grant usage on schema public to authenticated;
grant execute on function public.mi_rol() to authenticated;

grant select on public.checklists to authenticated;
-- Al crear, la persona no elige su autor, su estado ni las horas: los pone la base.
grant insert (area, equipo, equipo_actividad, fecha_turno, turno, hora_inicio, hora_termino, n_ot,
              detalle_realizado, observaciones, n_trabajadores, min_traslado, min_espera_bloqueo, cargo, id_envio, firma)
  on public.checklists to authenticated;
-- Al actualizar, solo se puede tocar el estado, el N° de OT y el motivo de anulación.
grant update (estado, n_ot, motivo_anulacion) on public.checklists to authenticated;
grant select on public.perfiles to authenticated;
grant select on public.actividades to authenticated;
grant insert (id_checklist, n, equipo, equipo_actividad, detalle_realizado, hora_inicio, hora_termino, n_ot)
  on public.actividades to authenticated;
grant update (n_ot) on public.actividades to authenticated;
grant select on public.catalogo to authenticated;
grant insert (tipo, padre, nombre) on public.catalogo to authenticated;
grant update (nombre, activo) on public.catalogo to authenticated;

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

-- Políticas de actividades (RLS): se ven si se ve su reporte.
drop policy if exists actividades_ver on public.actividades;
create policy actividades_ver on public.actividades for select to authenticated
  using (exists (select 1 from public.checklists c where c.id_checklist = actividades.id_checklist));

-- Se agregan solo en la misma operación que crea el reporte propio (creado_en = now() = inicio de esa
-- transacción), nunca después: un reporte enviado no gana actividades nuevas.
drop policy if exists actividades_crear on public.actividades;
create policy actividades_crear on public.actividades for insert to authenticated
  with check (public.mi_rol() in ('supervisor', 'capataz') and exists (
    select 1 from public.checklists c
     where c.id_checklist = actividades.id_checklist and c.creado_por = auth.uid()
       and c.estado = 'enviado' and c.creado_en = now()));

-- El programador completa la OT mientras el reporte esté enviado o recibido.
drop policy if exists actividades_programador_ot on public.actividades;
create policy actividades_programador_ot on public.actividades for update to authenticated
  using (public.mi_rol() = 'programador' and exists (
    select 1 from public.checklists c where c.id_checklist = actividades.id_checklist and c.estado in ('enviado', 'recibido')))
  with check (public.mi_rol() = 'programador');

-- Políticas del catálogo (RLS): todos los que iniciaron sesión lo leen; solo el programador lo cambia.
drop policy if exists catalogo_ver on public.catalogo;
create policy catalogo_ver on public.catalogo for select to authenticated using (true);
drop policy if exists catalogo_programador_crea on public.catalogo;
create policy catalogo_programador_crea on public.catalogo for insert to authenticated
  with check (public.mi_rol() = 'programador');
drop policy if exists catalogo_programador_cambia on public.catalogo;
create policy catalogo_programador_cambia on public.catalogo for update to authenticated
  using (public.mi_rol() = 'programador') with check (public.mi_rol() = 'programador');

-- Políticas de perfiles (RLS): cada uno ve el suyo; programador y planificador ven los nombres de todos.
drop policy if exists perfiles_ver on public.perfiles;
create policy perfiles_ver on public.perfiles for select to authenticated
  using (id = auth.uid() or public.mi_rol() in ('programador', 'planificador'));
-- Sin políticas de alta ni cambio: los perfiles los crea el administrador desde Supabase.

-- La clave secreta (service_role) ya no la usa la aplicación; queda solo para el administrador.
grant usage on schema public to service_role;
grant all on table public.checklists, public.perfiles, public.actividades, public.catalogo to service_role;

------------------------------------------------------------------------------------------------
-- 5. Datos: los checklists antiguos pasan a ser reportes de una actividad (sin perder nada)
------------------------------------------------------------------------------------------------
insert into public.actividades (id_checklist, n, equipo, equipo_actividad, detalle_realizado, hora_inicio, hora_termino, n_ot)
select c.id_checklist, 1, left(c.equipo, 80), c.equipo_actividad, c.detalle_realizado, c.hora_inicio, c.hora_termino, c.n_ot
  from public.checklists c
 where c.equipo_actividad is not null and c.detalle_realizado is not null
   and c.hora_inicio is not null and c.hora_termino is not null and c.hora_inicio <> c.hora_termino
   and not exists (select 1 from public.actividades a where a.id_checklist = c.id_checklist);

-- Catálogo inicial (solo si está vacío): el que tenía la app. Después lo administra el programador.
do $$
declare
  a_sup bigint; a_cha bigint; a_ti bigint; a_tp bigint; e text; l text;
begin
  if exists (select 1 from public.catalogo) then return; end if;
  insert into public.catalogo (tipo, nombre) values ('area', 'Superficie') returning id into a_sup;
  insert into public.catalogo (tipo, nombre) values ('area', 'Chancado') returning id into a_cha;
  insert into public.catalogo (tipo, nombre) values ('area', 'Transporte intermedio') returning id into a_ti;
  insert into public.catalogo (tipo, nombre) values ('area', 'Transporte principal') returning id into a_tp;
  foreach l in array array['L1', 'L2', 'L3'] loop
    foreach e in array array['Chancador', 'Apron Primario', 'Correa de Finos', 'Apron Secundario', 'Correa Sacrificio', 'Correa Intermedia'] loop
      insert into public.catalogo (tipo, padre, nombre) values ('equipo', a_cha, e || ' ' || l), ('equipo', a_ti, e || ' ' || l);
    end loop;
  end loop;
  insert into public.catalogo (tipo, padre, nombre) values
    ('equipo', a_cha, 'Correa Colectora Norte'), ('equipo', a_cha, 'Correa Reversible'),
    ('equipo', a_ti, 'Correa Colectora Norte'), ('equipo', a_ti, 'Correa Reversible');
  foreach e in array array['Alimentador Norte', 'Alimentador Sur', 'Correa Nivel 1', 'Correa Transferencia',
      'Correa Principal 1', 'Correa Principal 2', 'Correa Overland', 'Alimentador 1', 'Alimentador 2',
      'Correa Pila Mina', 'Correa Complementaria', 'Correa 442'] loop
    insert into public.catalogo (tipo, padre, nombre) values ('equipo', a_tp, e);
  end loop;
end $$;

------------------------------------------------------------------------------------------------
-- 6. Mejoras del programador (enero 2027): editar un checklist con registro de cambios
------------------------------------------------------------------------------------------------
-- Historial: cada dato que cambia en un checklist o en una actividad queda anotado, con quién, cuándo y por qué.
-- Lo escriben solo los triggers de la base (nadie lo puede insertar, cambiar ni borrar a mano).
create table if not exists public.cambios (
  id           bigint generated always as identity primary key,
  id_checklist bigint not null references public.checklists (id_checklist),
  id_actividad bigint references public.actividades (id_actividad),
  campo        text   not null,
  antes        text,
  despues      text,
  motivo       text,
  hecho_por    uuid   references auth.users (id),
  hecho_en     timestamptz not null default now()
);
create index if not exists cambios_checklist on public.cambios (id_checklist, hecho_en desc);

-- Anota en «cambios» los datos que cambiaron. El motivo lo deja la operación editar_reporte en la transacción.
create or replace function public.registrar_cambios() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare k text; a text; d text; v_motivo text := nullif(current_setting('reportemtto.motivo', true), '');
  cols text[] := case tg_table_name
    when 'checklists' then array['area', 'fecha_turno', 'turno', 'observaciones', 'n_trabajadores', 'min_traslado', 'min_espera_bloqueo', 'n_ot']
    else array['equipo', 'equipo_actividad', 'detalle_realizado', 'hora_inicio', 'hora_termino', 'n_ot'] end;
begin
  foreach k in array cols loop
    a := to_jsonb(old) ->> k; d := to_jsonb(new) ->> k;
    if a is distinct from d then
      insert into public.cambios (id_checklist, id_actividad, campo, antes, despues, motivo, hecho_por)
      values (new.id_checklist, (to_jsonb(new) ->> 'id_actividad')::bigint, k, a, d, v_motivo, auth.uid());
    end if;
  end loop;
  return null;
end $$;
revoke all on function public.registrar_cambios() from public, anon, authenticated;
drop trigger if exists checklists_cambios on public.checklists;
create trigger checklists_cambios after update on public.checklists
  for each row execute function public.registrar_cambios();
drop trigger if exists actividades_cambios on public.actividades;
create trigger actividades_cambios after update on public.actividades
  for each row execute function public.registrar_cambios();

-- Los datos del reporte solo los cambia el programador (y el administrador desde Supabase). Al supervisor la base no
-- lo deja, aunque mande la petición directo: solo puede anular el suyo mientras esté enviado.
create or replace function public.solo_programador_edita() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if auth.uid() is not null and coalesce(public.mi_rol(), '') <> 'programador' then
    if tg_table_name = 'checklists' and
       (new.area, new.equipo, new.fecha_turno, new.turno, new.observaciones, new.n_trabajadores, new.min_traslado, new.min_espera_bloqueo)
       is distinct from (old.area, old.equipo, old.fecha_turno, old.turno, old.observaciones, old.n_trabajadores, old.min_traslado, old.min_espera_bloqueo) then
      raise exception 'Solo el programador puede editar los datos del checklist' using errcode = '42501';
    end if;
    if tg_table_name = 'actividades' and
       (new.equipo, new.equipo_actividad, new.detalle_realizado, new.hora_inicio, new.hora_termino)
       is distinct from (old.equipo, old.equipo_actividad, old.detalle_realizado, old.hora_inicio, old.hora_termino) then
      raise exception 'Solo el programador puede editar las actividades' using errcode = '42501';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists checklists_solo_programador on public.checklists;
create trigger checklists_solo_programador before update on public.checklists
  for each row execute function public.solo_programador_edita();
drop trigger if exists actividades_solo_programador on public.actividades;
create trigger actividades_solo_programador before update on public.actividades
  for each row execute function public.solo_programador_edita();

-- Si cambia el horario de una actividad, la cabecera recalcula su duración y sus horas hombre.
drop trigger if exists actividades_totales on public.actividades;
create trigger actividades_totales after insert or update of hora_inicio, hora_termino on public.actividades
  for each row execute function public.actividades_totales();

-- Editar un reporte enviado o recibido: cabecera y actividades en una sola operación, con su motivo.
-- p = {"area", "fecha_turno", "turno", "observaciones", "n_trabajadores", "min_traslado", "min_espera_bloqueo",
--      "actividades": [{"id_actividad", "equipo", "equipo_actividad", "detalle_realizado", "hora_inicio", "hora_termino"}]}
create or replace function public.editar_reporte(p_id bigint, p jsonb, p_motivo text) returns void
language plpgsql security invoker set search_path = ''
as $$
declare a jsonb; v_equipo text;
begin
  if coalesce(public.mi_rol(), '') <> 'programador' then
    raise exception 'Solo el programador edita reportes' using errcode = '42501';
  end if;
  if char_length(btrim(coalesce(p_motivo, ''))) not between 5 and 300 then
    raise exception 'El motivo del cambio debe tener entre 5 y 300 caracteres' using errcode = '23514';
  end if;
  perform set_config('reportemtto.motivo', btrim(p_motivo), true);

  for a in select * from jsonb_array_elements(coalesce(p -> 'actividades', '[]'::jsonb)) loop
    update public.actividades
       set equipo = a ->> 'equipo', equipo_actividad = a ->> 'equipo_actividad', detalle_realizado = a ->> 'detalle_realizado',
           hora_inicio = (a ->> 'hora_inicio')::time, hora_termino = (a ->> 'hora_termino')::time
     where id_actividad = (a ->> 'id_actividad')::bigint and id_checklist = p_id;
    if not found then raise exception 'Una actividad no pertenece a este reporte' using errcode = '23514'; end if;
  end loop;

  -- El recuadro EQUIPO de la cabecera junta los equipos de las actividades, en su orden y sin repetir.
  select left(string_agg(x.equipo, ', ' order by x.primero), 200) into v_equipo
    from (select ac.equipo, min(ac.n) as primero from public.actividades ac where ac.id_checklist = p_id group by ac.equipo) x;

  update public.checklists
     set area = p ->> 'area', equipo = coalesce(v_equipo, equipo), fecha_turno = (p ->> 'fecha_turno')::date, turno = p ->> 'turno',
         observaciones = nullif(p ->> 'observaciones', ''), n_trabajadores = (p ->> 'n_trabajadores')::int,
         min_traslado = coalesce((p ->> 'min_traslado')::int, 0), min_espera_bloqueo = coalesce((p ->> 'min_espera_bloqueo')::int, 0)
   where id_checklist = p_id and estado in ('enviado', 'recibido');
  if not found then raise exception 'El reporte cambió de estado' using errcode = 'PT409'; end if;
end $$;
revoke all on function public.editar_reporte(bigint, jsonb, text) from public, anon;
grant execute on function public.editar_reporte(bigint, jsonb, text) to authenticated;

-- Permisos de columna para editar (las políticas RLS y el trigger de arriba deciden quién).
grant update (area, equipo, fecha_turno, turno, observaciones, n_trabajadores, min_traslado, min_espera_bloqueo)
  on public.checklists to authenticated;
grant update (equipo, equipo_actividad, detalle_realizado, hora_inicio, hora_termino) on public.actividades to authenticated;

-- Historial: se ve si se ve el checklist (el supervisor, los de sus reportes; programador y planificador, todos).
alter table public.cambios enable row level security;
revoke all on table public.cambios from anon, authenticated;
grant select on public.cambios to authenticated;
grant all on table public.cambios to service_role;
drop policy if exists cambios_ver on public.cambios;
create policy cambios_ver on public.cambios for select to authenticated
  using (exists (select 1 from public.checklists c where c.id_checklist = cambios.id_checklist));
