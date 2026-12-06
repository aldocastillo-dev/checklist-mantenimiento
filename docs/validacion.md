# Validación del MVP · ReporteMtto (Avance 9)

Este documento reúne la ronda de validación con usuarios, los hallazgos, la priorización y las mejoras del Avance 9. Las secciones 1 a 6 se completan durante y después de las sesiones (del 7 al 14 de diciembre). Las grabaciones y los consentimientos firmados **no están en el repositorio**: están en la subcarpeta del equipo en la carpeta del curso en Google Drive. Aquí cada persona figura como «Participante N».

## 0. Mejoras hechas antes de la validación (declaradas)

**Qué pasó.** Antes de las sesiones hicimos mejoras que **no salieron de la validación con usuarios**. Salieron del conocimiento del trabajo real dentro del equipo y del formato oficial del mandante:
- Uno de los integrantes trabaja como **programador de mantenimiento** en la empresa contratista, y recibe estos checklists todos los días.
- El **formato validado por el mandante** («Check List Entrega Trabajos de Mantenimiento») tiene una tabla de varias actividades, no una sola.

Las dejamos declaradas para que no se confundan con lo que aprendamos en las sesiones: **las mejoras con MoSCoW de la sección 5 son solo las que salgan de la evidencia de las sesiones y de la reunión con quien decide.**

**Por qué antes y no después.** Con el MVP del Avance 8, las sesiones habrían mostrado problemas que el equipo ya conocía:
- Hoy se reporta **un área con varias actividades por hoja**, y la app solo permitía una actividad por checklist.
- La firma se dibujaba pero **no se guardaba**, aunque es parte de la historia HU-03.
- El documento era una vista previa en pantalla, **no se podía imprimir**, aunque es parte de HU-04.

Una sesión que descubre lo que ya sabíamos no aporta información nueva. Preferimos que las sesiones prueben la versión que de verdad se usaría.

| Mejora previa | Origen | Historia que completa | Evidencia |
|---|---|---|---|
| **Varias actividades por área:** un checklist es un área (fecha, turno, quién entrega y una firma) con hasta 20 actividades. Cada actividad lleva su equipo, sub equipo, detalle, horario y N° de OT. «+ Añadir otra actividad en esta área» parte a la hora en que terminó la anterior | Formato oficial y trabajo diario del programador | HU-01 | [captura](img/vf/01-dos-actividades.png) |
| **Firma guardada:** la firma dibujada se guarda como imagen en el checklist y aparece en el detalle y en el documento | Brecha del Avance 8, declarada como limitación | HU-03 | [captura](img/vf/03-documento-oficial.png) |
| **Documento en el formato oficial:** tamaño carta, con el logo y las medidas de la hoja oficial y «Hoja X de Y» cuando no cabe en una hoja. Se imprime o se guarda como PDF desde el teléfono, y lo puede sacar también quien entrega, no solo el programador | El documento físico sigue siendo obligatorio (se escanea en el cierre técnico de la OT y se entrega a confiabilidad) | HU-04 | [hoja](img/vf/03-documento-oficial.png) · [PDF de 4 hojas](img/vf/06-documento-4-hojas.pdf) |
| **N° de OT por actividad:** el programador completa o corrige la OT de cada línea al recibir | Cada actividad del formato tiene su propia OT | HU-04 | Prueba automática |
| **Horas del turno contra la meta:** mientras reporta, la persona ve «Llevas 4 h de 9 h · te faltan 5 h». Cuenta las actividades más la espera de bloqueo; el traslado no se suma | Meta de 9 h por turno de la empresa (12 h − 2 h de traslado − 1 h de colación) | HU-01 | [captura](img/vf/02-horas-del-turno.png) |
| **Aviso de cruces al capataz:** si dos actividades se cruzan en el horario, se le avisa (no se bloquea). Al supervisor no, porque puede tener varias cuadrillas a la vez | Trabajo diario: el capataz tiene una sola cuadrilla | HU-01 | [captura](img/vf/04-capataz-cruce.png) |
| **Catálogo editable por el programador:** áreas → equipos → sub equipos. Se pueden agregar, renombrar, quitar y reactivar sin tocar el código. Quitar no borra: los checklists antiguos conservan el nombre | Las listas estaban fijas en el código y Chancado y Transporte intermedio compartían la misma lista provisoria | HU-01 | [captura](img/vf/05-catalogo-programador.png) |

**Entrar con un usuario (3-12-2026, antes de las sesiones).** Además del correo, se puede entrar con un usuario corto, por ejemplo «jperez». Por dentro corresponde a la cuenta jperez@example.com, así los capataces no necesitan un correo real para tener cuenta.

**Ajustes del documento hechos por el equipo (3-12-2026), también antes de las sesiones.** La firma se recorta al trazo y se imprime al doble de alto en el recuadro FIRMA, sin cambiar el tamaño de ningún recuadro, y se dibuja con tinta azul, como un lápiz pasta.

**Ajuste de estilo después de las sesiones (5-12-2026), pedido por el equipo y no por un hallazgo.** Los datos de los recuadros de abajo del documento (duración, traslado, espera de bloqueo y N° de trabajadores) van centrados y no a la izquierda. Al perforar la hoja para archivarla, la perforación a veces se llevaba el dato. Solo cambia el estilo: no cambian los datos, el formato ni el número de hojas (verificado en la prueba automática, con 1 y 4 hojas, en Chrome y con el área del iPhone).

**N° de trabajadores por defecto (5-12-2026), pedido por el equipo.** El checklist nuevo partía con 3 trabajadores. Ahora parte con 4, la cuadrilla más común, y después recuerda el último número que usó cada persona, así no lo cambia en cada reporte. Verificado en la prueba automática.

**Qué quedó fuera** (diseño completo en [diseno-version-final.md](diseno-version-final.md)): proyectos de reportabilidad para varias empresas, meta configurable por proyecto, grupos de turno 7x7 y la pantalla de cumplimiento. Son otro flujo (la administración que hace el programador), cambian buena parte de la base de datos y no alcanzaríamos a dejarlos probados antes de las sesiones. Quedan como limitación conocida y próxima versión.

**Cómo se verificó** (antes de publicar):
- El SQL nuevo se ejecutó **dos veces seguidas** sobre una copia de la base del Avance 8 con datos. No falló, no borró nada, y los checklists antiguos quedaron como checklists de una actividad, con la misma duración y las mismas horas hombre.
- Las **34 pruebas de políticas del Avance 8** siguen pasando, más **15 pruebas nuevas** de la base: crear con actividades (todo o nada), envío repetido, agregar actividades a un checklist ya enviado (rechazado), OT solo del programador, catálogo solo del programador, nadie borra.
- La **prueba automática en el navegador** contra PostgreSQL y PostgREST reales pasa **49 revisiones**: dos actividades, documento de una y de cuatro hojas, sin señal, un pendiente guardado por la versión anterior, cruces del capataz, catálogo, recepción con OT por actividad y permisos de cada rol.

## 1. MVP del flujo principal

Historias, dirección publicada y lo que queda fuera: en el [README](../README.md#mvp-del-flujo-principal-avance-9).

**Definición de terminado** (clase 7.1), revisada antes de las sesiones:

| Condición | Cómo se cumple |
|---|---|
| Cumple los criterios de aceptación de su historia | CA-1 a CA-8 en [pruebas.md](pruebas.md) |
| Sus filas del plan fueron ejecutadas y anotadas | [pruebas.md](pruebas.md), sección «Resultado de la ejecución» |
| Muestra estado de carga y mensaje de error entendible | Avance 8 ([robustecimiento.md](robustecimiento.md)) y filas de error del plan |
| Respeta los permisos definidos | Avance 8 ([permisos.md](permisos.md)) y CA-8 |
| Está desplegada y funciona | Dirección publicada desde `main` (PR #9) |
| No tiene fallas que bloqueen el flujo principal | Registro de fallas en [pruebas.md](pruebas.md) |

## 2. Ronda de validación con usuarios

Tareas, guion y condiciones: [guion-sesiones.md](guion-sesiones.md).

**Condiciones de esta ronda (declaradas):**
- **Momento.** Las sesiones se hacen durante la semana de trabajo en faena del integrante que trabaja allí, antes del 7 de diciembre. Por eso no siguen la organización sugerida del enunciado (sesiones del 7 al 14): del 7 al 13 ese integrante está de descanso, fuera de la faena.
- **Duración.** Cada sesión dura unos **10 minutos** (2 tareas y 2 preguntas) y no los 20 sugeridos. Es el tiempo que un capataz puede dejar su frente de trabajo.
- **Grabación.** Se graba solo la pantalla del teléfono, con audio, porque en faena no se graban personas ni instalaciones.
- **Facilitación.** Facilita una sola persona y la grabación reemplaza a quien anota, porque el resto del equipo no puede entrar a la faena.

**Datos reales, con el visto bueno de la profesora (3-12-2026).** Le consultamos a la profesora si los participantes podían registrar una actividad real del turno en vez de datos ficticios. Respondió que le parecía bien, con tres resguardos:

| Lo que pidió | Cómo lo resolvimos |
|---|---|
| Que la clave de Supabase no esté expuesta y que el acceso no quede abierto en la aplicación desplegada (revisando con la IA y a la vista) | **Con la IA:** revisamos el repositorio completo, incluida toda su historia de commits. Ninguna clave ni la dirección de Supabase aparece en los archivos que descarga el navegador (`src/`, sin `src/api/`). Las dos variables, `SUPABASE_URL` y `SUPABASE_PUBLISHABLE_KEY`, solo se leen en el servidor (`src/api/_supa.js`) desde las variables de entorno de Vercel. Ningún commit tiene claves y no hay `.env` en el repo. Sin sesión, la base no entrega nada: las pruebas de políticas del Avance 8 lo comprueban («anon» no lee ni escribe). **A la vista (3-12-2026, Chrome en el computador):** en la dirección publicada, el código fuente de `index.html` y de `app.js` no tiene «sb_» (0 coincidencias). «supabase» aparece solo 2 veces, en un texto de ayuda que nombra el archivo `supabase/schema.sql`, sin claves ni la dirección del proyecto. En la pestaña Network, las llamadas de datos son solo `checklists` y `catalogo` (200) y `sesion`, todas a `checklist-mantenimiento-src.vercel.app/api/…`, ninguna a Supabase. Las capturas están guardadas, sin nombres de participantes |
| Un consentimiento que diga expresamente que se trabaja con datos reales | Se agregó un punto (6) al consentimiento: qué datos reales quedan guardados (nombre, firma y actividad), dónde (Supabase), quién los puede ver, que el documento solo se usa como oficial si el participante y su empresa lo deciden, y que puede pedir que se borren. El punto 2 dice que se registra una actividad real |
| Cómo se maneja que el informe sea una tarea más para los operarios | No es una tarea más: la app **reemplaza** el check list en papel que ya llenan en cada turno, con los mismos datos y el mismo formato. En la sesión hacen en la app el reporte que igual tenían que hacer. Si la empresa todavía no acepta el documento digital como oficial, lo imprimen y lo firman como siempre, porque sale en el formato validado. Si alguien prefiere seguir con el papel, no participa, y no tiene ninguna consecuencia |

**Prueba piloto (3-12-2026, no cuenta entre las 5 sesiones).** Antes de la ronda, un supervisor probó la app publicada para comprobar que el guion se entendía.
- **Lo que pasó:** eligió el turno y la fecha sin problemas. Le costó escribir las horas: quería poner 14:00, pero el selector de hora del teléfono mostraba AM y PM.
- **Qué cambiamos:** las horas pasaron a un campo de **24 horas** que no depende de la configuración del teléfono. Se puede escribir «1400», «14:00» o «9», y la app lo deja como 14:00 o 09:00. Si se escribe una hora que no existe, como 25:00, avisa.
- **Cuándo:** lo cambiamos **antes** de la primera sesión, para que las 5 sesiones se hagan sobre la misma versión.
- **Verificación:** 3 revisiones nuevas en la prueba automática.
- **Segunda prueba del mismo supervisor (3-12-2026, también previa a las sesiones):** reportó una actividad con su propia cuenta y guardó el documento como PDF desde su iPhone. Salió una segunda página en blanco (falla F-2 en [pruebas.md](pruebas.md)). Al corregirla, una nueva prueba desde el iPhone mostró que el final de la hoja pasaba a otra página (falla F-3), porque Safari tiene un área de impresión más chica. Las dos se corrigieron antes de la primera sesión.

Como este supervisor ya conocía la app por las pruebas previas, si participa en la ronda queda declarado en su hoja de registro. Lo que haga más rápido o sin dudar se toma con cuidado en el análisis.

Las hojas de registro de cada participante se agregan aquí, sin nombres, como «Participante 1» a «Participante 5».

## 3. Reunión con quien decide

Se completa después de la reunión.

## 4. Hallazgos

Se completa después de las sesiones (un hallazgo por patrón observado en 3 o más participantes, con sus cuatro atributos).

## 5. Mejoras priorizadas (MoSCoW)

Se completa después de las sesiones, vinculando cada mejora a su hallazgo.

## 6. Iteración y retroalimentación a los participantes

Se completa al implementar las mejoras MUST.
