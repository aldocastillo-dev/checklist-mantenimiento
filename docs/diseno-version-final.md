# Diseño de la versión final · ReporteMtto

Mejoras para llevar la aplicación al trabajo real en Sigma S.A. (contrato 4600028079 con Codelco), y dejarla lista para usarse en otras empresas. Surgen de cómo se reporta hoy en terreno. Están ordenadas por prioridad: lo primero es lo que más falta hace y de lo que depende el resto.

> **Estado (2 de diciembre de 2026).** Antes de las sesiones del Avance 9 se hicieron los puntos **1, 2 y 3**, y del punto **4** el **catálogo editable**. Se declaran como mejoras previas en [`validacion.md`](validacion.md), sección 0. Hubo un ajuste respecto de este diseño: el tiempo de bloqueo, el traslado y el N° de trabajadores quedaron **uno por hoja**, como en el formato oficial, no uno por actividad. La meta quedó fija en 9 h. El resto del punto 4 (proyectos, integrantes, cargos y meta configurable) y los puntos 5, 6 y 7 quedan para la próxima versión.

## 1. Reporte por área con varias actividades

**Problema.** Hoy cada checklist es una sola actividad. En terreno, el formato validado por Codelco tiene varias líneas: un supervisor que trabaja en Chancado L2 en la correa de finos y en el apron secundario entrega **una hoja** con las dos actividades y sus dos OT. Ejemplo típico: monitoreo de temperatura de la correa CP02 en la polea de cola, las poleas motrices y la polea cremallera, con 3 OT en el mismo documento.

**Decisión.**
- **Un reporte = un área** (por ejemplo «Chancado L2»), con su fecha, turno, quién entrega y **una sola firma**. No se mezclan áreas en un reporte, porque no se puede estar físicamente en dos a la vez.
- **Dentro del reporte, varias actividades.** Cada una tiene su **equipo** (la columna EQUIPO del formato), detalle, hora de inicio y término, **su propio N° de OT**, trabajadores y tiempo de bloqueo.
- En la pantalla, después de cada actividad aparece **«+ Añadir otra actividad en esta área»**. La nueva sale con la **hora de inicio igual a la hora de término de la anterior**, para que queden una tras otra, y se puede corregir.
- El programador **recibe el reporte completo** y completa o corrige **la OT de cada actividad**.

## 2. Documento en el formato de Codelco (PDF e impresión)

- El documento replica **exactamente** el formato «Check List Entrega Trabajos de Mantenimiento» validado por Codelco. No se le cambia nada.
- **Tamaño carta.** La app arma las hojas: cada una repite la cabecera, lleva las líneas de actividad que caben, y si hay muchas actividades o detalles largos, sigue en la siguiente. Cada hoja dice **«Hoja 1 de 2»**, **«Hoja 2 de 2»**, etc.
- **El supervisor o capataz también puede imprimirlo**, no solo el programador. En su reporte tiene «Descargar PDF» e «Imprimir». Desde el teléfono se elige una impresora de la red o «Guardar como PDF».
- Así puede corchetear la ART y dejar el documento en físico antes de bajar de turno. Esto sirve sobre todo al turno noche, que termina el miércoles a las 08:00, cuando el programador del turno entrante puede ser el contraturno.

## 3. Horas del turno (cuota diaria)

**Problema.** En Sigma, cada supervisor o capataz debe reportar **9 horas de trabajo por turno**: un turno de 12 h, menos 2 h de traslado y 1 h de colación. Si hacen horas extra, pueden reportar más. Hoy nadie sabe, mientras reporta, cuánto lleva.

**Decisión.**
- Mientras reporta, la app muestra **horas de reloj contra la meta**: «Llevas 7 h de 9 h. Te faltan 2 h». Si pasa la meta, no se bloquea: «9 h completas + 1 h extra».
- **Qué cuenta para la meta:** el tiempo de la actividad (de inicio a término) **más el tiempo de bloqueo**. El bloqueo cuenta porque las esperas a eléctricos y operadores de Codelco no son responsabilidad de Sigma, y si se dejan fuera se pierden HH.
- **El traslado es configurable por proyecto** («¿el traslado cuenta para la meta? sí/no»). En Sigma parte en **no**, porque el turno ya descuenta 2 h de traslado. Cuando el traslado de materiales es parte del trabajo (preparativos), se incluye en la hora de inicio de la actividad.
- Se cuenta por **fecha y turno**, no por día calendario, porque el turno noche cruza la medianoche. Los anulados no cuentan; los pendientes sin señal sí.
- Las **HH** se siguen mostrando aparte. La meta son horas de reloj por persona que reporta; las HH multiplican por la cuadrilla (9 h × 4 personas = 36 HH).
- **Cruces de horario:** al **capataz** se le avisa si dos actividades suyas se cruzan, porque tiene una sola cuadrilla. El **supervisor** sí puede tener actividades simultáneas, porque puede tener varias cuadrillas.

## 4. Proyectos de reportabilidad

**Decisión.**
- El **programador o planificador crea un proyecto**, por ejemplo «Reportabilidad Sigma · Contrato 4600028079». Define:
  - la **meta de horas** por turno (9 h en Sigma);
  - si el traslado cuenta para la meta;
  - qué formato de documento usa (el de Codelco para Sigma; genérico para otras empresas).
- La meta la define él porque es quien hace la oferta al cliente con esas HH.
- Agrega a los **integrantes** por su correo: capataces, supervisores, operadores y otros programadores.
- **Varios programadores por proyecto.** El programador y su contraturno ven y reciben los mismos reportes, así que no importa quién esté de turno el miércoles a las 08:00.
- **Cada programador ve solo los reportes de sus proyectos.** Así la app sirve a otras empresas sin mezclar datos. Se hace con las mismas políticas RLS del Avance 8, pero por proyecto.
- **Cargos editables por proyecto:** supervisor, capataz, supervisor hidráulico, operador de camión pluma, rigger, etc. Los operadores de camión pluma también reportan, y su reporte considera al operador y al rigger.
- **Catálogo editable de áreas, subáreas y equipos.** El programador agrega o quita áreas (Chancado L1, L2…) y los equipos de cada una, sin tocar el código. **Quitar no borra**: el equipo deja de aparecer en la lista, pero los reportes antiguos conservan su nombre. Se mantiene «Otro (escribir)», y lo que se escribe a mano seguido se puede agregar al catálogo.
- Las cuentas las sigue creando el administrador en Supabase. Invitar por correo desde la app queda para después.

## 5. Grupos de turno (7x7 y rotaciones)

**Problema.** Hoy la app adivina el turno por la hora del teléfono (de 8 a 20 es día), y eso falla para la cuadrilla de traslape y para quien reporta fuera de horario. Además, sin saber quién está de turno, no se puede saber quién **debía** reportar.

**Cómo es el turno en Sigma**
- **Ciclo 7x7:** 7 días de trabajo, **de miércoles a martes**, y 7 de descanso.
- **Turno día:** de 08:00 a 20:00. **Turno noche:** de 20:00 a 08:00 (el último turno noche termina el miércoles a las 08:00).
- **Cuadrilla de traslape:** el mismo ciclo, pero de **06:00 a 18:00** (día) y de **18:00 a 06:00** (noche).
- **Cómo rota cada uno:**
  - La mayoría **alterna**: un ciclo de día y el siguiente de noche.
  - Los **operadores de camión pluma** son 3 equipos: 2 de día y 1 de noche. Cada uno hace **dos ciclos de día y uno de noche**.
  - El **supervisor hidráulico** y el **programador** son **solo de día**. El programador tiene contraturno durante su descanso, pero no turno noche.

**Decisión.** El programador crea **grupos de turno**, y cada uno tiene:
- **inicio del ciclo** (miércoles, en una fecha dada);
- **días de trabajo y de descanso** (7 y 7);
- **horario de día y de noche** (08–20 / 20–08, o 06–18 / 18–06 para el traslape);
- **secuencia de turnos por ciclo**, que se repite:
  - alterna: `día, noche`;
  - camión pluma: `día, día, noche`;
  - solo día: `día`.

Cada integrante se asigna a un grupo. La app calcula sola, día a día, quién trabaja, en qué turno y horario, y el reporte sale con **la fecha y el turno ya puestos**.

**Corrección manual.** Para horas extra, reemplazos o cambios de turno, quien reporta puede cambiar el turno en el reporte. Queda registrado que lo cambió a mano, para que el programador lo vea. La app no intenta resolver cada excepción: lo raro se corrige a mano.

## 6. Cumplimiento

- Una pantalla para el programador o planificador, con cada integrante y sus turnos: **horas reportadas contra la meta**, si **faltó un reporte** de alguien que estaba de turno, y si envió **antes de terminar el turno**. Esto último es justamente la evidencia de la hipótesis del Avance 2: que el checklist llegue al programador antes del fin del turno.
- **Cuidado ético:** medir el cumplimiento de personas puede usarse para castigar. Por eso:
  - cada integrante ve **sus propios números**;
  - queda escrito **para qué** se usa (planificar y cuadrar HH, no sancionar) y **quién** lo ve (los programadores y planificadores del proyecto).

## 7. Para después (fuera de esta versión)

- **ART por actividad:** N° de ART, lista de participantes por nombre (de ahí saldría el N° de trabajadores) y foto de la ART firmada. La foto trae nombres y firmas de trabajadores, y en el Avance 5 se sacó el botón «Foto» por privacidad. Si se agrega, solo la ve el líder del proyecto y tiene un plazo para borrarse.
- **Otros documentos asociados al reporte:** protocolos, checklists de confiabilidad, etc. La base queda preparada para que un reporte tenga documentos asociados.
- **Invitar integrantes por correo** desde la app.

## Prioridades (MoSCoW)

| Prioridad | Mejora | Por qué |
|---|---|---|
| **Must** | 1. Reporte por área con varias actividades | Es como se trabaja hoy, y todo lo demás depende de esto |
| **Must** | 2. PDF con el formato de Codelco, «Hoja X de Y», imprimible por quien reporta | El documento físico sigue siendo obligatorio |
| **Must** | 3. Horas del turno contra la meta | Es lo que más ayuda al supervisor al reportar |
| **Should** | 4. Proyectos: meta, integrantes, cargos y catálogo | Sin esto, la meta y los equipos quedan fijos en el código |
| **Should** | 5. Grupos de turno 7x7 con corrección manual | Turno correcto sin depender de la hora del teléfono |
| **Could** | 6. Pantalla de cumplimiento | Necesita los grupos de turno para saber quién debía reportar |
| **Won't (por ahora)** | 7. ART, otros documentos e invitaciones | Se declaran como limitación conocida |

## Qué cambia en la base de datos (resumen)

| Tabla | Para qué |
|---|---|
| `proyectos` | Nombre, contrato, meta de horas por turno, si cuenta el traslado, formato del documento |
| `miembros` | Quién pertenece a cada proyecto, con su cargo y su grupo de turno |
| `cargos` | Cargos editables por proyecto |
| `areas`, `equipos` | Catálogo editable, con baja lógica |
| `grupos_turno` | Inicio del ciclo, días de trabajo y descanso, horarios y secuencia de turnos |
| `reportes` | Cabecera: proyecto, área, fecha, turno (y si se corrigió a mano), quién entrega, estado y firma |
| `actividades` | Las líneas del reporte: equipo, detalle, horario, OT, trabajadores, bloqueo y traslado |

Los checklists actuales se convierten en reportes de una sola actividad, sin perder datos. Las políticas RLS pasan a revisar **la pertenencia al proyecto**, además del rol.
