# Validación del MVP · ReporteMtto (Avance 9)

Este documento reúne la ronda de validación con usuarios, los hallazgos, la priorización y las mejoras del Avance 9. Las secciones 2 a 6 se completaron con las sesiones, la reunión con quien decide y la iteración. Las grabaciones y los consentimientos firmados **no están en el repositorio**: están en la subcarpeta del Equipo 1 dentro de la [carpeta de grabaciones y consentimientos del curso](https://drive.google.com/drive/folders/1xUMmAzuUd8zHfFdO2za4FOIMcH-MpuJA?usp=sharing), con acceso restringido a cuentas institucionales de la USACH. Aquí cada persona figura como «Participante N».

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

### Hojas de registro (sin nombres)

**Sesiones:** 5 participantes del perfil de usuario: 4 capataces y 1 supervisor de la empresa contratista. Cada uno registró una actividad real de su turno en la versión publicada desde `main` (PR #13), con su propia cuenta. Participantes 1 y 2 el 4-12-2026, y Participantes 3, 4 y 5 el 5-12-2026. Todas las sesiones fueron sobre la **misma versión**: los ajustes del 5-12 (sección 0) se publicaron después de la última sesión. Las grabaciones de pantalla y los 5 consentimientos firmados están en la carpeta del curso en Drive.

**Tareas:** (1) registrar la actividad del turno y enviarla; (2) abrir el documento e imprimirlo o guardarlo como PDF. **Preguntas al final:** (1) ¿qué le costó?; (2) ¿usaría la app en vez del papel?

| Participante | Cargo | Terminó el reporte | Lo que **hizo** (observado en la grabación) | Lo que **dijo** |
|---|---|---|---|---|
| Participante 1 | Capataz | Sí, solo | Se detuvo en el N° de OT porque no la tenía a mano (**2:10**). Leyó la ayuda de debajo del campo, que dice que se puede dejar vacío, y siguió | «No me costó, está todo explicado». Prefiere el digital, «es más cómodo». Pidió poder adjuntar **fotos de la ART** para entregar toda la documentación digital |
| Participante 2 | Capataz | Sí, **con ayuda** | Dudó al escribir la actividad mientras copiaba su reporte desde WhatsApp (**1:25**). No leyó las indicaciones de la pantalla e hizo preguntas que la app ya respondía | «Me costó hacerlo por primera vez». No respondió la pregunta 2 |
| Participante 3 | Capataz | Sí, solo | Completó el reporte sin detenerse. Dudó solo al imprimir el documento, por poca costumbre con el teléfono más que por la app | «Nada, está sencilla y se entiende bien». Prefiere el digital, «se ahorra tiempo». Preguntó si la **ART** se podría hacer de la misma forma |
| Participante 4 | Capataz | Sí, solo | Dudó al pasar de una pantalla a la siguiente (**3:50**). En cada paso preguntaba si lo estaba haciendo bien, pero siguió solo y lo hizo bien | «Nada». El digital «está más fácil» |
| Participante 5 | Supervisor (el del piloto, ver abajo) | Sí, solo | Preguntó qué hacer con la OT (**1:50**). Eligió el área **Superficie**, que no tiene equipos en la lista: pasó por alto el campo que aparece para escribir la ubicación y, al tocar «Siguiente», le salió el aviso. Lo leyó y lo completó solo | «Me costó la identificación cuando no es un punto de la planta (Superficie). Lo demás, las actividades y el horario, sin problema». En digital «se facilita mucho más» |

**Intervenciones del facilitador (declaradas).** La consigna era no ayudar, pero en dos sesiones se respondió una pregunta:
- **Participante 2:** se le respondieron preguntas sobre el funcionamiento. Por eso figura «con ayuda».
- **Participante 5:** a la pregunta por la OT se le dijo «déjala pendiente», en vez de dejar que encontrara la ayuda.

En el análisis cuenta la duda **antes** de la intervención, que es lo que mostró la grabación.

**Participante 5 conocía la app (declarado).** Es el supervisor de la prueba piloto (sección 2), así que ya había usado la app. Lo tomamos con cuidado: si algo le resultó fácil, puede ser porque ya lo conocía. Aun así dudó en la OT y en Superficie, lo que refuerza el hallazgo H1 en vez de debilitarlo.

## 3. Reunión con quien decide

**Con quién y cuándo:** el **ingeniero jefe de mantenimiento** del mandante (Codelco), que decide si el área acepta el documento que genera la app. Estaba también otro ingeniero de mantenimiento del mandante. Reunión presencial en faena, el **4-12-2026 a las 18:00**, después de las dos primeras sesiones.

**Qué se mostró:** la app funcionando en el teléfono, sin informe ni presentación: un checklist enviado y su documento en el formato oficial.

**Qué se le consultó y qué decidió:** hoy los check list se entregan escritos a mano. Le preguntamos si en estos días podíamos entregarle la documentación con el documento que sale de la app. Revisó la información y respondió que **sí se puede, sin problemas**.

**Contraste con los criterios de aceptación:**
- **CA-7 (documento en el formato oficial):** lo aceptó como documento de entrega. No pidió cambiar recuadros ni agregar datos.
- **CA-1 y CA-4 (actividades y observaciones):** el documento trae lo que su área revisa: área, equipos, actividades, horario, horas hombre, observaciones y firma de quien entrega.

**Solicitudes y comentarios:**

| Lo que se planteó | Tipo | Respuesta del equipo (fundamento · costo · qué queda fuera) |
|---|---|---|
| Ninguna solicitud de cambio: el formato se acepta como está | No aplica | Se mantiene la versión mostrada |
| El otro ingeniero contó que hace un tiempo el mandante intentó algo parecido, pero lo dejaron porque **las fotografías saturaban muy rápido el almacenamiento en la nube** | **Información nueva:** el equipo no conocía ese intento ni por qué falló | Confirma que **W1 (fotos de la ART) queda fuera** (sección 5). **Fundamento:** guardar fotos fue lo que hizo fracasar el intento anterior, y el plan gratuito de Supabase tiene poco espacio de archivos. **Costo** de hacerlo bien: almacenamiento, compresión, límites por usuario y políticas nuevas. **Fuera:** las fotos. La app guarda solo texto y la firma (una imagen pequeña, de menos de 200 KB) |

Centrar los recuadros de abajo **no** salió de esta reunión: fue una mejora del equipo (sección 0).

## 4. Hallazgos

Un hallazgo es un mismo problema observado en **3 o más** participantes. Lo observado en menos queda como observación, sin hallazgo. Severidad: **bloquea** (no puede terminar), **entorpece** (termina con dudas, errores o ayuda) o **estético**.

### H1 · Los participantes se detienen en campos y pasos que la app ya explica

| Qué falla | A cuántos | Cuánto estorba | Dónde está la prueba |
|---|---|---|---|
| Se detienen o preguntan en el N° de OT, en el campo de ubicación de un área sin equipos, al pegar su reporte y al avanzar de pantalla. La respuesta estaba escrita en la pantalla, pero debajo del campo o sin destacar | **4 de 5** (Participantes 1, 2, 4 y 5) | **Entorpece:** los 4 terminaron, uno con ayuda | P1 **2:10** (OT) · P2 **1:25** (pegar desde WhatsApp) · P4 **3:50** (pasar de pantalla) · P5 **1:50** (OT) y, después, el campo de ubicación de Superficie |

**Insight:** en terreno se lee lo que está **antes** del campo, no lo que está debajo. Una ayuda escrita bajo el campo se encuentra recién después de dudar o de equivocarse. Y quien teme equivocarse duda al avanzar porque la app no le dice que todavía no se envía nada y que puede volver.

### Lo que declararon (no es un hallazgo de falla)

Los 4 que respondieron la pregunta 2 (Participantes 1, 3, 4 y 5) dicen que prefieren el reporte digital al papel: «más cómodo», «se ahorra tiempo», «más fácil». Es lo que **dijeron**, no lo que se observó. Lo que sí se observó es que **5 de 5 terminaron el reporte** con una actividad real.

### Observaciones bajo el umbral (menos de 3 participantes)

| Observación | Participantes | Problema detrás del pedido |
|---|---|---|
| O1 · Adjuntar fotos de la ART o hacer la ART en la app | 2 de 5 (P1 y P3) | La documentación de la entrega sigue repartida entre el papel y la app: la ART va aparte |
| O2 · Duda al imprimir o guardar el PDF desde el teléfono | 1 de 5 (P3) | Poca costumbre con «Compartir → Imprimir» en el teléfono |

## 5. Mejoras priorizadas (MoSCoW)

El tablero está en **GitHub Projects**: [ReporteMtto · Avance 9 MoSCoW](https://github.com/users/aldocastillo-dev/projects/1), con una columna por categoría. Cada tarjeta indica el hallazgo u observación que la originó. Las propuestas iniciales las ordenó la IA (bitácora, Encargo 13). **La clasificación la decidió el equipo** según el impacto (cuánto estorba × a cuántos) y el esfuerzo. El equipo revisó la propuesta completa y no la cambió.

| Mejora | Categoría | Origen | Impacto · esfuerzo |
|---|---|---|---|
| **M1** · Área sin equipos (ej. Superficie): en vez de la lista vacía, un solo campo «Ubicación o equipo *», destacado, con la ayuda arriba y el cursor ahí. Si queda vacío, el aviso dice qué escribir | **MUST** | H1 (P5) | Entorpece a 4 de 5 · menos de 1 sesión |
| **M2** · La ayuda del N° de OT («¿No lo tienes a mano? Déjalo vacío: el programador lo completa después») pasa **arriba** del campo | **MUST** | H1 (P1, P5) | Entorpece a 4 de 5 · menos de 1 sesión |
| **M3** · Bajo «Siguiente» y «Firmar»: «Todavía no se envía nada: puedes volver atrás y corregir. Se envía recién al tocar «Guardar y enviar»» | **MUST** | H1 (P4, P2) | Entorpece a 4 de 5 · menos de 1 sesión |
| **M4** · La ayuda del detalle dice cómo pegar desde **WhatsApp** («mantén el dedo… Copiar… Pegar») | **MUST** | H1 (P2) | Entorpece a 4 de 5 · menos de 1 sesión |
| **S1** · Inducción de 5 minutos en la charla de inicio de turno, con una hoja de una página (cómo entrar, los 3 pasos, la OT puede quedar vacía, cómo imprimir). Tareas: hoja, charla con cada cuadrilla, cuenta para cada capataz | **SHOULD** | H1 (P2: «la primera vez») | Ayuda a quien entra por primera vez · 1 a 2 sesiones, fuera del código |
| **C1** · En la pantalla del documento, una ayuda corta para imprimir o guardar el PDF según el teléfono (Android / iPhone) | **COULD** | O2 (P3) | 1 de 5 · menos de 1 sesión |
| **W1** · Adjuntar fotos de la ART o hacer la ART en la app | **WON'T** (limitación conocida) | O1 (P1, P3) | Ver la justificación abajo |

**Limitaciones conocidas (WON'T) y por qué:**
- **W1 · ART en la app.** La ART es otro documento del mandante, con su propio formato y sus propias firmas, y este MVP digitaliza solo el check list de entrega. Guardar fotos requiere almacenamiento de archivos, políticas nuevas y revisar qué datos de la faena pueden salir en una foto. En la reunión con quien decide (sección 3) supimos además que un intento anterior del mandante se dejó porque **las fotos saturaban el almacenamiento**. Lo pidieron 2 de 5, sin patrón. Queda para una versión siguiente, si el mandante lo pide.
- **Las de la sección 0** siguen fuera, por las razones de esa sección: proyectos para varias empresas, meta configurable, grupos de turno 7x7 y pantalla de cumplimiento.

**Fallas por categoría** (clase 7.2):

| Falla u observación | Categoría | Estado |
|---|---|---|
| F-1 · Checklist duplicado al volver atrás desde la impresión | Corrección inmediata | Cerrada antes de las sesiones ([pruebas.md](pruebas.md)) |
| F-2 · Segunda página en blanco al guardar el PDF en el iPhone | Corrección inmediata | Cerrada antes de las sesiones |
| F-3 · El final de la hoja pasaba a otra página en el iPhone | Corrección inmediata | Cerrada antes de las sesiones |
| H1 · Dudas en campos y pasos que la app ya explica | Corrección inmediata | M1 a M4 implementadas (sección 6) |
| O2 · Duda al imprimir desde el teléfono | Pendiente | C1 en el tablero |
| O1 · ART en la app | Limitación conocida | W1 |

## 6. Iteración y retroalimentación a los participantes

**Qué se cambió y desde qué hallazgo.** Solo las mejoras MUST (M1 a M4, hallazgo H1), en `src/app.js` y `src/styles.css`. Versión: PR [#18](https://github.com/aldocastillo-dev/checklist-mantenimiento/pull/18) «Avance 9 · Mejoras MUST del hallazgo H1» (`dev` → `main`, 10-12-2026). No cambia la base de datos, la API ni el documento impreso.

**Capturas:** [Superficie, campo «Ubicación o equipo»](img/vf/07-h1-superficie.png) · [ayuda de la OT arriba y aviso bajo «Siguiente»](img/vf/08-h1-ot-y-aviso.png).

**Se volvió a probar:**
- **La prueba automática en el navegador** pasa **56 revisiones** (51 anteriores más 5 nuevas de H1; 57 con el ajuste de abajo). Las nuevas comprueban:
  - que con Superficie aparece un solo campo «Ubicación o equipo», con el cursor ahí;
  - que, si queda vacío, el aviso dice qué escribir;
  - que la ayuda de la OT está arriba del campo;
  - que el aviso «todavía no se envía nada» aparece en el paso 1 y en el paso 2.

  Todo lo anterior sigue pasando: documento de 1 y de 4 hojas en Chrome, márgenes de Safari y iPhone, sin señal, permisos y catálogo.
- **La prueba que detectó cada problema, en la dirección publicada:** los momentos de las sesiones (P1 2:10, P2 1:25, P4 3:50 y P5 1:50 con Superficie), repetidos en el teléfono después del merge. **Todos pasan** (10-12-2026). El resultado está en [pruebas.md](pruebas.md), en «Segunda ejecución».
- **El plan completo (24 filas):** se volvió a correr entero sobre la versión publicada. **24 de 24 pasan** (10-12-2026), según [pruebas.md](pruebas.md).

**Ajuste al volver a probar (10-12-2026).** En la dirección publicada, Superficie mostró bien el campo «Ubicación o equipo» (M1). Después, el programador agregó **2 equipos a Superficie desde el catálogo** (Instalación Sigma y Patio de correas), sin cambiar el código. Con eso apareció un caso del mismo hallazgo: esos equipos no tienen sub equipos, así que el sub equipo se escribe a mano, y su indicación seguía **debajo** del campo. Al elegir «Otro (escribir)», el campo aparecía sin ninguna indicación. Se aplicó el mismo criterio de M1 y M2: la indicación va **arriba** de todo campo que se escribe a mano (área, equipo y sub equipo). Va en el PR [#19](https://github.com/aldocastillo-dev/checklist-mantenimiento/pull/19), «Avance 9 · H1: indicación arriba al escribir a mano» (10-12-2026). La prueba automática suma 1 revisión: **57 en total**.

**Retroalimentación a cada participante.** A cada uno se le escribió por WhatsApp qué cambió a partir de su aporte. En el caso de la ART, se le explicó por qué no entra en esta versión. Los mensajes se enviaron el **10-12-2026 a las 15:10**, después de publicar los PR #18 y #19. Las capturas, sin nombres ni números, están en la carpeta del curso.

| Participante | Qué se le informó | Medio y fecha |
|---|---|---|
| Participante 1 | La ayuda de la OT ahora está arriba del campo, a la vista. La ART con fotos no entra en esta versión, y se le explicó por qué | WhatsApp · 10-12-2026, 15:10 |
| Participante 2 | La ayuda para pegar desde WhatsApp, y el aviso de que nada se envía hasta el final y se puede volver | WhatsApp · 10-12-2026, 15:10 |
| Participante 3 | La ART no entra en esta versión, y por qué. La ayuda para imprimir quedó como mejora pendiente (C1) | WhatsApp · 10-12-2026, 15:10 |
| Participante 4 | El aviso de que nada se envía hasta tocar «Guardar y enviar» y que se puede volver atrás | WhatsApp · 10-12-2026, 15:10 |
| Participante 5 | Con Superficie ahora aparece un solo campo «Ubicación o equipo», destacado. La ayuda de la OT está arriba del campo | WhatsApp · 10-12-2026, 15:10 |
