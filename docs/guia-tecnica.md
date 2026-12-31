# Guía técnica · ReporteMtto

Esta guía es para quien instala, mantiene o recibe el sistema: cómo dejarlo corriendo desde cero, qué piezas tiene, por qué está construido así y qué quedó pendiente. Para usar la app en el día a día, ver la [guía de uso](guia-uso.md).

> [!NOTE]
> ReporteMtto es un **MVP**, no un producto terminado. Hoy lo usa un solo turno (Turno A, 7x7) y corre en planes gratuitos. Lo que falta para un uso formal está en [Deuda técnica](#deuda-técnica) y en [continuidad](continuidad.md).

## Piezas y cómo se conectan

```mermaid
flowchart LR
    P([Supervisor, capataz o programador<br/>navegador del teléfono o PC])
    G[GitHub<br/>rama main]
    V[Vercel<br/>página + funciones]
    F[Pantallas<br/>src/index.html, app.js, styles.css]
    B[Servidor<br/>src/api/sesion.js, checklists.js, catalogo.js]
    D[(Supabase<br/>Auth + tablas checklists, actividades,<br/>catalogo y perfiles)]

    G -- "despliegue automático al cambiar main" --> V
    P -- "abre la dirección pública" --> V
    V --> F
    F -- "/api/... con el token de la persona" --> B
    B -- "HTTPS con el token de la persona<br/>(las reglas RLS deciden qué puede hacer)" --> D
```

| Pieza | Qué hace | Dónde está |
|---|---|---|
| Pantallas | Formulario del checklist, firma, bandeja, catálogo y documento oficial. Guardan los checklists sin señal en el navegador (`localStorage`) y los reenvían | `src/index.html`, `src/app.js`, `src/styles.css` |
| Servidor | Inicia la sesión, vuelve a validar todo, calcula horas y habla con la base con el token de cada persona | `src/api/*.js` (Node.js, sin librerías) |
| Base de datos | Tablas, reglas por rol (RLS), triggers que impiden borrar, calculan totales y anotan cada cambio en `cambios`, y las funciones `crear_reporte`, `recibir_reporte` y `editar_reporte` | `supabase/schema.sql` |
| Publicación | Sirve la carpeta `src/` y convierte `src/api/` en funciones | Vercel, con **Root Directory** `src` |
| Código y documentación | La rama `main` es lo publicado y lo entregado | GitHub: `aldocastillo-dev/checklist-mantenimiento` |

## Dejarlo corriendo desde cero

**Qué necesita:** Node.js 20.6 o superior (probado con la 22) y una cuenta de [Supabase](https://supabase.com). No hay `npm install`: no usa librerías.

1. Clonar el repositorio y abrir una terminal en su carpeta.
2. En Supabase, crear un proyecto. En **SQL Editor → New query**, pegar **todo** `supabase/schema.sql` y tocar **Run**. Crea las tablas, las reglas, las políticas y un catálogo inicial. Se puede correr más de una vez sin borrar nada.
3. Crear al menos una cuenta de supervisor y una de programador ([Crear una cuenta](#crear-una-cuenta)).
4. En **Project Settings → API Keys**, copiar la **Project URL** (sin `/rest/v1/`) y la clave **pública** (empieza con `sb_publishable_`). La clave secreta no se usa en ninguna parte.
5. Copiar `.env.example` como `.env` y completar `SUPABASE_URL` y `SUPABASE_PUBLISHABLE_KEY`. El `.env` no se sube: está en `.gitignore`.
6. Ejecutar `node --env-file=.env scripts/server-local.js` y abrir http://localhost:3000.
7. Probar el flujo: entrar como supervisor, enviar un checklist, entrar como programador y marcarlo como recibido.

**Publicar en Vercel:** importar el repositorio con **Root Directory** `src`, agregar las dos variables en **Settings → Environment Variables** y desplegar. La dirección debe quedar sin protección de despliegue (**Settings → Deployment Protection**). Cada cambio en `main` se publica solo en 1 o 2 minutos.

**Controles de prueba:** con `?pruebas` en la dirección (por ejemplo `/?pruebas#/login`) aparecen los controles para simular falta de señal o un N° de OT inválido. Sin eso no se ven.

## Operación

### Crear una cuenta

1. En Supabase: **Authentication → Users → Add user → Create new user**, con correo y contraseña, y marcar **Auto Confirm User**. Si el correo termina en `@example.com`, la persona entra escribiendo solo la parte de antes de la arroba.
2. Darle nombre y rol en **SQL Editor**. Los roles son `supervisor`, `capataz`, `programador` y `planificador`:

```sql
insert into public.perfiles (id, nombre, rol, empresa)
select id, 'Nombre Apellido', 'capataz', 'Sigma S.A.'
  from auth.users where lower(email) = 'usuario@example.com'
on conflict (id) do update set nombre = excluded.nombre, rol = excluded.rol;
```

Una cuenta sin perfil no puede entrar: la app le pide un rol.

### Cambiar una contraseña

Cada persona cambia la suya en la app, en **Contraseña** ([guía de uso](guia-uso.md#10-cambiar-tu-contraseña)). La app confirma la contraseña actual con Supabase y cambia la clave con esa sesión recién iniciada, así Supabase no pide volver a autenticarse.

Si alguien la olvidó, el programador le pone una provisoria en **SQL Editor** y le pide que la cambie al entrar:

```sql
update auth.users
   set encrypted_password = crypt('CLAVE-NUEVA', gen_salt('bf')), updated_at = now()
 where lower(email) = 'usuario@example.com';
```

### Rotar claves y dar de baja

Cuando alguien deja el proyecto o una clave pudo quedar expuesta:

1. **Personas:** en **Authentication → Users**, borrar la cuenta de quien se va o cambiarle la contraseña. Sus checklists no se borran.
2. **Clave pública de Supabase:** en **Project Settings → API Keys**, crear una clave pública nueva, ponerla en Vercel (**Settings → Environment Variables → SUPABASE_PUBLISHABLE_KEY**), volver a desplegar y recién entonces desactivar la antigua.
3. **Accesos a los servicios:** quitar a la persona de GitHub (colaboradores), Vercel (equipo) y Supabase (organización).

Borrar una clave del historial de GitHub no la invalida: si llegó a publicarse, se rota.

### Respaldar los datos

El plan gratuito de Supabase no incluye respaldos automáticos que se puedan restaurar. Mientras se siga en ese plan, hay que exportar a mano **una vez por semana**: en **Table Editor**, abrir `checklists`, `actividades`, `catalogo` y `perfiles` y exportar cada una a CSV. Los archivos se guardan fuera del repositorio, porque tienen nombres reales.

### Pasar a planes pagados

Para un uso formal hacen falta los planes pagados: el plan gratuito de Vercel es solo para uso personal, y Supabase pausa los proyectos gratuitos tras una semana sin uso. El costo es de unos US$ 45 al mes (Supabase Pro, US$ 25, y Vercel Pro, US$ 20 por integrante), según los precios revisados el 17-12-2026 en [supabase.com/pricing](https://supabase.com/pricing) y [vercel.com/pricing](https://vercel.com/pricing). Antes de pagar, conviene pasar las cuentas de servicio a un correo de la empresa ([continuidad](continuidad.md#paquete-de-traspaso)).

### Actualizar la base después de una versión nueva

Cuando una versión trae cambios en `supabase/schema.sql` (la bitácora lo dice en su encargo), se vuelve a ejecutar **todo** el archivo en **SQL Editor → New query → Run**. Está escrito para correr más de una vez: crea lo que falta y no borra datos. La versión de enero de 2027 agrega la tabla `cambios` (historial), la función `editar_reporte` y los triggers que anotan los cambios; hasta que se ejecute, el detalle se ve sin historial y «Guardar cambios» avisa que falta actualizar la base.

## Decisiones y su motivo

Las decisiones de arquitectura están completas en [arquitectura.md](arquitectura.md#decisiones-de-arquitectura-adr). En resumen:

| Decisión | Por qué |
|---|---|
| El servidor vuelve a validar todo y la base tiene sus propias reglas (ADR 1) | Un dato inválido nunca queda guardado, aunque alguien altere la petición |
| Supabase como base de datos (ADR 2) | Gratuito y sin servidor que administrar |
| Funciones de Vercel junto a la página (ADR 3) | Un solo lugar de publicación y nada extra que pagar |
| El servidor entra con el token de cada persona, no con la clave secreta (ADR 4) | Las reglas RLS revisan cada fila; la clave secreta no existe en la app |
| El checklist y sus actividades se guardan en una sola operación (ADR 5) | No quedan cabeceras sin actividades si algo falla a medio camino |
| El catálogo vive en la base y el checklist guarda los nombres como texto (ADR 6) | El programador cambia las listas sin programar y los checklists antiguos no cambian |
| HTML, CSS y JavaScript sin frameworks | Menos piezas que mantener; cualquier persona con conocimientos básicos de web puede leerlo |

## Deuda técnica

> [!WARNING]
> Estos pendientes son conocidos y están decididos, no olvidados. Ninguno impide el uso actual en el Turno A, pero varios son condición para el piloto formal ([continuidad](continuidad.md)).

| Pendiente | Qué pasa hoy | Qué haría falta |
|---|---|---|
| No hay recuperación por correo | Los correos son `@example.com` y el correo de Supabase de fábrica no envía a terceros | Correos reales, un servidor de correo propio (SMTP) en Supabase y una pantalla para la clave nueva |
| Las cuentas de servicio están a nombre personal | GitHub, Vercel y Supabase dependen del correo de una persona | Pasarlas a un correo de la empresa |
| Plan gratuito de Supabase casi lleno | Las firmas se guardan como imagen dentro de la base y ocupan espacio | Plan pagado, o guardar las firmas comprimidas |
| La exportación a Excel no llena la hoja del programa | Descarga un CSV con las columnas de las hojas diarias; se pega o se cruza por N° Orden a mano | Leer el programa semanal (.xlsb) y llenar lo real directo, o traer lo programado desde SAP |
| Cola sin señal básica | Si se borran los datos del navegador antes de recuperar señal, el pendiente se pierde | Una cola completa con IndexedDB y reintentos programados |
| La app no abre sin conexión desde cero | Hay que haberla abierto con señal una vez | Instalarla como app (service worker) |
| El borrador vive solo en la pestaña | Si se recarga antes de enviar, se pierde lo escrito | Guardar el borrador en el navegador |
| La firma de quien recibe sigue en papel | Se firma sobre la hoja impresa | Firma del receptor en la app, si el mandante la acepta |
| Las pruebas automáticas no están en el repositorio | Las revisiones automáticas que cita la bitácora las escribió y corrió el agente de IA en su propio entorno, contra una copia local de la base. Las pruebas sobre la versión publicada están en [pruebas.md](pruebas.md) | Subir los scripts de prueba con instrucciones para correrlos |

## Prueba del computador ajeno

Esta guía tiene que poder seguirla alguien que nunca vio el proyecto, sin preguntar nada. La prueba la hace una persona ajena al equipo, en un computador que nunca ejecutó el proyecto, siguiendo solo el texto de [Dejarlo corriendo desde cero](#dejarlo-corriendo-desde-cero). Cada vez que tenga que preguntar algo, eso falta escrito y se corrige aquí.

| Fecha | Quién la hizo | Dónde se trabó | Qué se corrigió |
|---|---|---|---|
| Pendiente | | | |
