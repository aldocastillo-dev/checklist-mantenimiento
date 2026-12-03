-- Perfiles de las cuentas de los participantes de la validación (Avance 9). Datos ficticios: «Participante N».
-- Antes de ejecutar esto, crea las 5 cuentas en Supabase: Authentication -> Users -> Add user -> Create new user,
-- con los correos de abajo, una contraseña que elijas (no la escribas en el repositorio ni en el chat) y «Auto Confirm User» marcado.
-- Después pega esto en el SQL Editor (rol postgres) y dale Run.
-- Si un participante es supervisor y no capataz, cambia 'capataz' por 'supervisor' en su línea antes de ejecutar.
insert into public.perfiles (id, nombre, rol, empresa)
select u.id, p.nombre, p.rol, 'Sigma S.A.'
  from (values
    ('participante1@example.com', 'Participante 1', 'capataz'),
    ('participante2@example.com', 'Participante 2', 'capataz'),
    ('participante3@example.com', 'Participante 3', 'capataz'),
    ('participante4@example.com', 'Participante 4', 'capataz'),
    ('participante5@example.com', 'Participante 5', 'capataz')
  ) as p (email, nombre, rol)
  join auth.users u on lower(u.email) = p.email
on conflict (id) do update set nombre = excluded.nombre, rol = excluded.rol, empresa = excluded.empresa;

-- Revisión: deben salir 5 filas.
select p.nombre, p.rol, u.email from public.perfiles p join auth.users u on u.id = p.id
 where lower(u.email) like 'participante_@example.com' order by p.nombre;
