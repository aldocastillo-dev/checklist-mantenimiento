# Bitácora de uso de IA

Herramienta utilizada: Claude (Anthropic).

## Encargo 1: Estructurar el Avance 1 (propuesta de valor, alcance y usuarios)
- **Objetivo:** Ordenar nuestro problema de reportabilidad de mantenimiento en el formato que pide el Avance 1.
- **Instrucción entregada:** Subimos el enunciado y un borrador de 2 planas con desafío, lienzo, alcance y usuarios en dónde describimos el problema que conocemos de terreno: checklist a mano, entregado con uno o dos días de atraso, que retrasa las HH en SAP y el cierre de OT.
- **Respuesta obtenida:** Revisión del borrador de 2 planas con desafío, lienzo, alcance y usuarios. La IA agregó una sexta sección porque el enunciado decía "seis secciones" y enumeraba cinco.
- **Qué se aceptó y qué se corrigió:** El problema, los usuarios y la evidencia fueron aporte nuestro. Corregimos el borrador con un dato propio: el personal reporta con más detalle técnico por WhatsApp que en papel. Eso cambió el desafío (dos consecuencias) y el lienzo (4 filas). Eliminamos la sexta sección porque no estaba dentro de los requerimientos del trabajo.
- **Cómo se verificó:** Contrastamos el documento con los criterios del enunciado: desafío planteado como problema y no como solución, usuarios con rol concreto, y alcance con la columna "qué no".

## Encargo 2: Borrador del caso de uso, la maqueta y el roadmap (Avance 2)
- **Objetivo:** Obtener un primer borrador coherente de las tres piezas del Avance 2.
- **Instrucción entregada:** Subimos el enunciado del Avance 2 y pedimos revisar el borrador de casos e uso, maqueta y roadmap para armar las piezas de forma coherente con el Avance 1.
- **Respuesta obtenida:** Revisión y modificación de caso de uso, maqueta de 5 pantallas y 9 tarjetas de roadmap. El borrador precargaba área, equipo y N° de OT desde el sistema.
- **Qué se aceptó y qué se corrigió:** Nosotros detectamos que la precarga obligaba a traer datos de SAP, contradiciendo el alcance del Avance 1 y obligando a operar dos sistemas. Pedimos eliminarla: el N° de OT quedó opcional y corregible por el programador. Se ajustaron caso de uso, maqueta y alcance en conjunto.
- **Cómo se verificó:** Revisamos que cada pantalla correspondiera a un paso del caso de uso y que nada contradijera el Avance 1.

## Encargo 3: Revisión del roadmap en Notion
- **Objetivo:** Que la IA revisara el tablero de roadmap que armamos nosotros en Notion.
- **Instrucción entregada:** Armamos el tablero (Ahora / Próximo / Después) a partir del Avance 2 y enviamos la captura para revisión.
- **Respuesta obtenida:** La IA señaló numeración inconsistente en las tarjetas y que el tablero conservaba el nombre por defecto.
- **Qué se aceptó y qué se corrigió:** Aceptamos ambas observaciones. Además, por criterio propio, movimos el dictado por voz de "Ahora" a "Después", porque es una mejora y no la base de la solución. Mantuvimos separado el tablero de tareas del curso.
- **Cómo se verificó:** Comprobamos que las tarjetas describieran resultados para el usuario y no tareas del equipo, y que el orden reflejara la prioridad real de construcción.

## Encargo 4: Revisión del documento completo del Avance 2
- **Objetivo:** Que la IA revisara el documento que completamos nosotros antes de entregarlo.
- **Instrucción entregada:** Subimos el Word con los cambios que aplicamos (roadmap, captura, ajustes de alcance).
- **Respuesta obtenida:** La IA detectó tres problemas: faltaba un integrante en la lista, se había borrado el párrafo que explica por qué no hay integración con SAP, y se mezclaban "supervisor" y "capataz".
- **Qué se aceptó y qué se corrigió:** Corregimos los tres puntos: verificamos la lista de integrantes, restituimos el párrafo que explica por qué no hay integración con SAP, y unificamos "supervisor" como usuario principal.
- **Cómo se verificó:** Releímos el documento completo y lo exportamos a PDF con el nombre pedido.

## Encargo 5: Avance 3 (repositorio y estructura de datos)
- **Objetivo:** Saber qué faltaba para el Avance 3 y proponer la estructura de datos.
- **Instrucción entregada:** Subimos las instrucciones del Avance 3 y los Avances 1 y 2, y pedimos un checklist de lo pendiente y un boceto de las tablas.
- **Respuesta obtenida:** Lista de requisitos del repositorio, guía paso a paso y una propuesta de 5 tablas (USUARIO, CHECKLIST, DETALLE_TECNICO, FOTO, FIRMA) con diagrama y ejemplos.
- **Qué se aceptó y qué se corrigió:** Aceptamos la separación en tablas, con el detalle técnico aparte para no guardar varios datos en una celda. Corregimos tres cosas: las horas hombre de los ejemplos usaban fórmulas distintas y dejamos una sola; en FIRMA reemplazamos el nombre repetido por clave externa a USUARIO; y cambiamos `fecha_turno` a tipo fecha para que calzara con los ejemplos. También agregamos la tabla de relaciones y cardinalidad.
- **Cómo se verificó:** Revisamos que cada tabla saliera de un sustantivo del caso de uso, que las claves externas apuntaran a registros existentes, que los ejemplos calzaran con los tipos y que ningún campo obligatorio quedara vacío.

## Encargo 6: Avance 4 (historias de usuario, criterios y wireframes)
- **Objetivo:** Preparar las historias de usuario, los criterios de aceptación de la historia principal y los wireframes del flujo principal.
- **Instrucción entregada:** Subimos las instrucciones del Avance 4, nuestro caso de uso y la estructura de datos, y enviamos un borrador de historias y de wireframes, además de preguntas para conversar con un supervisor.
- **Respuesta obtenida:** Una guía de preguntas para la conversación corregida, corrección de las cuatro historias con criterios de aceptación para la principal, y cinco wireframes con sus cuatro notas.
- **Qué se aceptó y qué se corrigió:** Hicimos nosotros la conversación con un supervisor y con sus respuestas ajustamos el borrador: agregamos una historia para el número SAP de los repuestos, que se le olvida, y corregimos el flujo de firma, porque la firma del mandante se hace en papel y no en la app. Por eso quitamos de la estructura de datos la firma de quien recibe, para que coincidiera con los wireframes. También agregamos una nota de mejora futura sobre la firma digital del mandante y elegimos el nombre ReporteMtto.
- **Cómo se verificó:** Revisamos que cada historia tuviera cargo concreto y beneficio, que el "Entonces" de la historia principal describiera lo que se ve en pantalla y que los nombres de campos de los wireframes coincidieran con docs/datos/estructura_datos.md.

## Encargo 7: Avance 5 (prototipo navegable y análisis ético)
- **Objetivo:** Construir el prototipo navegable de las 5 pantallas del Avance 4 y redactar el análisis ético sobre ese prototipo.
- **Instrucción entregada:** Subimos las instrucciones del Avance 5, las historias de usuario, los wireframes, la estructura de datos y el checklist oficial en Excel y PDF, y pedimos armar el prototipo, `docs/prototipo.md` y `docs/etica.md`.
- **Respuesta obtenida:** Un prototipo en HTML, CSS y JavaScript (`src/`) con las cinco pantallas, validación, estados vacío, de carga y de error y dos caminos alternativos; los documentos `docs/prototipo.md` y `docs/etica.md`; y capturas del antes y el después.
- **Qué se aceptó y qué se corrigió:** La primera versión inventaba campos que el checklist oficial no tiene (causa de falla, repuesto, medición, pendiente, fotos, voz). Nosotros pedimos ajustarla al formato que ya autorizó el mandante: una actividad por reporte, listas de áreas y equipos reales, cargo (Supervisor o Capataz) y empresa tomados del perfil, N° de OT de 9 dígitos y el N° SAP del repuesto dentro de las observaciones. Con eso se actualizaron la estructura de datos (se eliminaron DETALLE_TECNICO y FOTO), las historias HU-01 y HU-02, los wireframes y el análisis ético. La IA propuso además agregar etiquetas visibles a los campos «Otro». Quedan por confirmar entre nosotros los plazos de conservación de datos, las personas responsables de cada riesgo, la lista de equipos de Chancado frente a Transporte intermedio y la lista de Superficie.
- **Cómo se verificó:** Recorrimos el prototipo de punta a punta (flujo principal, sin señal, campo vacío, cancelar, bandeja vacía y con error); comparamos cada recuadro con el checklist oficial; comprobamos con los ejemplos reales que las horas hombre dan 12,5 y 6,0; medimos contraste (mínimo 5,3:1) y tamaño de los elementos (mínimo 48 px); y revisamos que cada campo de la ficha de datos existiera en `docs/datos/estructura_datos.md` y en el formulario.

## Encargo 8: Avance 6 (diseño de prueba de usuarios)
- **Objetivo:** Diseñar la prueba de usuarios del flujo principal: hipótesis, tareas con umbral, perfiles, pauta de la sesión y plan para registrar lo observado.
- **Instrucción entregada:** Subimos las instrucciones del Avance 6 y pedimos un plan de trabajo y borradores de `docs/prueba-usuarios.md` y `docs/pauta-validacion.md`, a partir de nuestras historias de usuario y del prototipo.
- **Respuesta obtenida:** Hipótesis, tres tareas con ficha y umbral, tabla de perfiles, una pauta de 18 minutos con consentimiento, contexto y SUS, y un plan con roles, planilla y regla de decisión.
- **Qué se aceptó y qué se corrigió:** Aceptamos la estructura y las tres tareas. Corregimos los tiempos con nuestra experiencia de trabajo (hacer el documento a mano toma entre 5 y 20 minutos) y definimos a quién invitar con contactos reales del rubro, sin incluir a quien diseñó el prototipo. Con solo 2 programadores o planificadores, cambiamos el umbral de T3 a «las 2 personas». Como una sola persona podría facilitar la sesión, el registro se hace después, viendo la grabación. También acortamos el consentimiento y la pauta, porque la app busca simplicidad. Queda por confirmar el plazo de conservación de las grabaciones.
- **Cómo se verificó:** Revisamos que los escenarios no nombraran botones ni pantallas y que ninguna pregunta sugiriera la respuesta ni pidiera una opinión sobre el futuro (la excepción son dos afirmaciones del SUS, que es un instrumento estándar). Comprobamos que las etapas sumaran menos de 20 minutos, que los umbrales tuvieran número antes de observar y que no hubiera datos personales en el repositorio.

## Encargo 9: Avance 7 (prueba de concepto del camino delgado)
**Encargo al agente (contexto, intención, restricciones y verificación):**
- **Contexto:** ReporteMtto es un prototipo web de HTML, CSS y JavaScript sin librerías (`src/`), publicado en Vercel con la carpeta raíz `src`. Las cinco pantallas funcionan simuladas y la estructura de datos está en `docs/datos/estructura_datos.md`. Hay un repositorio en GitHub con las ramas `dev` y `main`, y el despliegue sale de `main`.
- **Intención:** que una sola acción, «Guardar y enviar» el checklist de una actividad, funcione de punta a punta: entrada en pantalla, validación en el servidor, un registro guardado en una base de datos (Supabase) y un folio como respuesta, con el caso de éxito y al menos un caso de error.
- **Restricciones:** sin librerías nuevas ni pantallas nuevas; las claves solo en variables de entorno (`.env.example` sin valores, `.env` fuera del repositorio); la validación debe estar en el servidor aunque el formulario ya valide; datos de ejemplo inventados; lo demás del prototipo queda simulado; código que el equipo pueda explicar.
- **Verificación:** enviar datos inválidos directo al servidor, sin pasar por el formulario, y comprobar que no se guardan; revisar que no haya claves en el código; probar el caso de éxito, el error y el servicio caído desde la pantalla; y seguir el README desde cero.

**Registro:**
- **Objetivo:** Construir la prueba de concepto de la acción «entregar el checklist» y su documentación (`docs/arquitectura.md`, README, `.env.example`).
- **Instrucción entregada:** El encargo de arriba, junto con las instrucciones del Avance 7 y el código del prototipo.
- **Respuesta obtenida:** Una función en el servidor (`src/api/checklists.js`) con su validación (`_validar.js`) y su acceso a la base (`_db.js`), el esquema de la tabla (`supabase/schema.sql`), el cambio en el botón «Guardar y enviar» para que llame al servidor, un servidor local para probar (`scripts/server-local.js`) y los documentos.
- **Qué se aceptó y qué se corrigió:** Aceptamos que el servidor valide por su cuenta, que calcule él mismo la duración y las horas hombre en vez de confiar en el teléfono, que ignore cualquier campo que no esté en su lista y que no use librerías: la base se llama con `fetch`, sin `supabase-js`. La base queda cerrada al navegador (sin políticas de acceso) y solo entra el servidor con su clave. Corregimos tres cosas: (1) la primera versión de la validación aceptaba minutos de traslado y de espera negativos; lo detectó la prueba que enviaba datos inválidos directo al servidor y se agregó la regla; (2) el agente agregó un control «Envío» en la franja de controles del prototipo, que nadie había pedido: lo dejamos porque es la única forma de mostrar el error del servidor desde la pantalla, ya que el formulario no deja pasar un N° de OT inválido, y lo declaramos en el README; (3) el checklist pendiente por falla del servidor vive solo en la memoria de la pestaña, y esa limitación quedó escrita en `docs/arquitectura.md` en lugar de prometer un guardado que no existe.
- **Cómo se verificó:** Probamos el servidor con 10 datos inválidos (N° de OT corto, detalle vacío, hora imposible, trabajadores en 0, turno y cargo inexistentes, fecha imposible, inicio igual al término, minutos negativos y cuerpo vacío): todos dan error 400 y no se guarda ninguna fila. Un campo extra y un estado enviado a la fuerza se ignoran. Con la base caída el servidor responde 503 sin mostrar detalles internos. Desde la pantalla recorrimos el caso exitoso con su folio (las horas hombre dan 12,5 como en la hoja), el error del servidor y su corrección, el servicio caído con su reenvío y el envío sin señal. Estas pruebas se hicieron en el computador con un servicio que simula la API de Supabase. Revisamos con una búsqueda que no hubiera claves en el código ni en `.env.example`.


## Encargo 10: Ajustes a la prueba de concepto según la retroalimentación (Avance 7)
**Encargo al agente:** revisar la prueba de concepto contra la retroalimentación de los avances 1, 2 y 5 y la clase 7.1, y corregir lo que faltaba sin agregar pantallas ni librerías. En los avances 1 y 2 la profesora nos advirtió que el modo sin conexión es lo más difícil técnicamente y que Supabase no guarda nada local por su cuenta.

**Registro:**
- **Objetivo:** que el checklist pendiente no se pierda si se cierra la aplicación, que se vea que hay checklists sin enviar y dejar escrita una prueba de humo corta.
- **Respuesta obtenida:** los pendientes se guardan en el navegador del teléfono (`localStorage`) y se reenvían al abrir la aplicación con señal, al volver la conexión o con un botón «Enviar ahora»; un aviso arriba de la pantalla 1 («Tienes 1 checklist sin enviar»); el largo máximo de los campos de texto también en el formulario; la sección «Limitaciones conocidas» del README y `docs/prueba-humo.md`.
- **Qué se aceptó y qué se corrigió:** aceptamos `localStorage` en vez de IndexedDB porque alcanza para probar la idea y es simple de explicar; la cola completa queda declarada como limitación. La primera versión no recuperaba los pendientes al reabrir, porque la clave de guardado se leía antes de definirse; lo detectó la prueba automática y se corrigió.
- **Cómo se verificó:** se repitió la prueba automática completa con el servicio que simula Supabase (32 revisiones, todas pasan), con pruebas nuevas para el pendiente guardado y recuperado al reabrir, el botón «Enviar ahora», el doble clic en «Guardar y enviar» y un texto de 3.000 caracteres enviado directo al servidor.
- **Error encontrado en la prueba real:** al grabar el video, con dos pestañas abiertas, un checklist enviado sin señal quedó **dos veces** en la tabla: las dos pestañas compartían el pendiente guardado en el navegador y cada una lo envió. Pedimos al agente que lo corrigiera en el servidor y no solo en la pantalla: cada checklist lleva ahora un código único (`id_envio`), la base no acepta dos filas con el mismo código (columna `unique`) y, si llega repetido, el servidor responde con el folio que ya existía. Además, las pestañas se avisan cuando cambian los pendientes. Verificamos que la prueba automática nueva (dos pestañas enviando el mismo pendiente, y el mismo `id_envio` enviado dos veces directo al servidor) **fallaba con el código anterior** y pasa con el corregido (49 revisiones en total).
- **Segundo error encontrado en la prueba real:** después de recargar, el control decía «Sin señal» pero el checklist se enviaba igual. El navegador recordaba lo elegido en el menú, mientras la aplicación partía siempre «con señal». Se corrigió para que, al abrir, la aplicación lea lo que muestran los controles (y se pidió al navegador no recordarlos). Lo verificamos simulando un navegador que recuerda «Sin señal»: con el código anterior se enviaba y con el corregido queda pendiente.
- **Prueba con Supabase real:** el 20 de noviembre de 2026, Aldo Castillo la corrió en la vista previa de `dev` en Vercel, con la base real. El caso exitoso dio el folio 1 y su fila apareció en la tabla `checklists`; el N° de OT inválido mostró el mensaje del servidor y la tabla siguió con 1 fila; un checklist enviado sin señal quedó pendiente, sobrevivió al cierre de la pestaña y se guardó solo al reabrir (fila 3); el doble clic guardó una sola fila. Capturas en `docs/img/poc/` y resultados en `docs/prueba-humo.md`.

## Encargo 11: Avance 8 (robustecimiento, seguridad y permisos)
**Encargo al agente (contexto, intención, restricciones y verificación):**
- **Contexto:** la PoC del Avance 7 crea el checklist con validación en el servidor y guarda en Supabase, pero sin usuarios. El servidor entraba a la base con la clave secreta, que se salta todas las reglas. Le entregamos como especificación las dos tablas que escribimos primero: las **reglas de validación** campo por campo (hoy en `docs/robustecimiento.md`) y la **matriz de permisos** (supervisor: crea y ve solo los suyos y anula los suyos mientras no estén recibidos; programador: ve todos, recibe, corrige la OT y anula con motivo; planificador: solo consulta; administrador: fuera de la app, y nadie borra).
- **Intención:** completar las operaciones sobre el checklist (consultar, recibir y anular con baja lógica), con inicio de sesión por roles y denegación por defecto en la pantalla, el servidor y la base (RLS).
- **Restricciones:** solo el objeto de la PoC (tablas `checklists` y `perfiles`); sin librerías nuevas; la clave secreta fuera de la aplicación; la regla en el formulario **y** en el servidor **y** en la base; ocultar un botón no cuenta como permiso; nunca borrar físicamente; cuentas de prueba ficticias y fuera del repositorio.
- **Verificación:** probar las políticas entrando como cada rol en un PostgreSQL real; pedir lo prohibido por fuera de la pantalla (consola del navegador y llamada directa a Supabase); correr los 5 intentos de rotura de la clase 6.1 y las 4 pruebas de la clase 6.2 con dos cuentas.

**Registro:**
- **Objetivo:** que la acción del checklist resista el uso real y que cada rol pueda hacer solo lo que le corresponde.
- **Instrucción entregada:** el encargo de arriba, con las dos tablas, las instrucciones del Avance 8 y el código del Avance 7.
- **Respuesta obtenida:**
  - `supabase/schema.sql` con estados, perfiles, reglas automáticas (trigger) y políticas RLS.
  - Las funciones `src/api/sesion.js`, `src/api/_usuario.js` y `src/api/_supa.js`.
  - `src/api/checklists.js` con consultar, recibir, editar OT y anular.
  - En la pantalla: inicio de sesión, «Mis checklists», la «Bandeja» y el detalle con sus cuatro estados.
  - Los documentos `docs/robustecimiento.md` y `docs/permisos.md`.
- **Qué se aceptó y qué se corrigió:**
  - **La clave secreta en el servidor (venía del Avance 7).** Con ella las políticas RLS no restringían nada, porque esa clave se las salta. Pedimos que el servidor entre a la base con el **token de cada persona** y la clave pública. La clave secreta salió de la aplicación y de Vercel (ADR 4 en `docs/arquitectura.md`).
  - **Horas hombre falsificables.** El cálculo estaba solo en el servidor, así que un supervisor podía llamar directo a Supabase con su token e inventar las horas. Ahora las calcula la base con una regla automática. Además, el usuario solo puede escribir las columnas permitidas: no su autor, ni las horas, ni quién recibió.
  - **Supabase caído se leía como sesión vencida.** La prueba automática encontró que, si la autenticación no respondía, el servidor contestaba «Tu sesión expiró» y la app echaba a la persona. Lo corregimos a 503, «No es un error tuyo».
  - **Pendientes compartidos entre cuentas.** Había una sola lista de pendientes por navegador, así que el checklist sin enviar de un supervisor se podía mandar con la sesión del programador. Ahora hay una lista por cuenta.
  - **Aceptamos** el 404 igual para «no existe» y para «no es tuyo» (así no se revela qué folios existen), y el 409 cuando dos personas cambian el mismo checklist a la vez.
- **Cómo se verificó:**
  - Ejecutamos `schema.sql` dos veces seguidas sobre una copia de la base del Avance 7 con datos, y no falló ni borró nada.
  - Probamos 34 casos de las políticas entrando como cada rol en PostgreSQL real. Todos pasan.
  - Corrimos una prueba automática en el navegador con dos cuentas, contra PostgreSQL y PostgREST reales (el mismo motor que usa Supabase). Pasan 49 revisiones: sin sesión, registro ajeno, acción prohibida desde la consola y directo a la base, doble clic, sin señal, sesión vencida y servicio caído.
  - Buscamos claves en el historial del repositorio y no encontramos ninguna.
- **Prueba en la dirección publicada:** el 28-11-2026, Aldo Castillo la corrió en la vista previa de `dev` en Vercel, con la base real y las dos cuentas de prueba. Pasaron los 5 intentos de rotura (campo vacío, doble clic, texto largo, sin señal y registro inexistente), y también recibir y anular como programador. En las 4 pruebas de permisos, el supervisor no pudo ver un checklist ajeno ni recibir desde la consola (403), mientras que el programador sí pudo recibir. Capturas en `docs/img/av8/` y video enlazado en `docs/permisos.md`. Al configurar Supabase, el propio editor SQL rechazó cambiar un perfil con el rol `authenticated`, lo que confirmó que las políticas restringen de verdad.

## Encargo 12: Versión final, mejoras previas a la validación (Avance 9)
**Encargo al agente (contexto, intención, restricciones y verificación):**
- **Contexto:** el MVP del Avance 8 registraba **una actividad por checklist**, la firma no se guardaba y el documento era solo una vista previa. Uno de nosotros trabaja como programador de mantenimiento en la empresa contratista. Con esa experiencia y con el formato oficial del mandante escribimos el diseño de la versión final (`docs/diseno-version-final.md`): reporte por área con varias actividades, documento en el formato oficial con «Hoja X de Y», horas del turno contra la meta de 9 h y catálogo editable.
- **Intención:** dejar estas mejoras hechas **antes** de las sesiones del Avance 9, para que los participantes prueben la versión que de verdad se usaría y no descubran lo que el equipo ya sabía.
- **Restricciones:**
  - El formato oficial no se cambia.
  - No se rompen los checklists ni los pendientes de la versión anterior.
  - Se mantienen la denegación por defecto y la RLS del Avance 8.
  - Sin librerías nuevas.
  - Proyectos, turnos 7x7 y cumplimiento quedan fuera, para no arriesgar el flujo principal.
  - Todo queda **declarado** como mejora previa: no se presenta como resultado de la validación.
- **Verificación:**
  - Ejecutar el SQL dos veces sobre una copia de la base del Avance 8 con datos.
  - Repetir las 34 pruebas de políticas y agregar las nuevas.
  - Prueba automática en el navegador con cuatro roles.
  - Revisar el documento impreso en tamaño carta, con una hoja y con varias.

**Registro:**
- **Objetivo:** que el checklist digital calce con la hoja real (un área, varias actividades, una firma) y que el documento se pueda imprimir.
- **Instrucción entregada:** el encargo de arriba, con el diseño, las instrucciones del Avance 9, el formato oficial (Excel y PDF) y el código del Avance 8.
- **Respuesta obtenida:**
  - Las tablas `actividades` y `catalogo`.
  - Las funciones `crear_reporte` y `recibir_reporte` (todo o nada) y las políticas nuevas.
  - `src/api/catalogo.js` y los cambios en `checklists.js` y `_validar.js`.
  - En la pantalla: varias actividades, horas del turno, aviso de cruces al capataz, firma guardada, OT por actividad, catálogo del programador y el documento imprimible.
- **Qué se aceptó y qué se corrigió:**
  - **Bloqueo, traslado y trabajadores por actividad (corregido).** En nuestro diseño iban en cada actividad. El formato oficial tiene **un solo recuadro** de cada uno por hoja, así que quedaron en la cabecera, igual que el formato.
  - **Agregar actividades después de enviar (corregido).** La primera política dejaba agregar actividades a un checklist propio durante 5 minutos después de crearlo, y la prueba de la base lo detectó. Ahora solo se pueden agregar en la misma operación que crea el checklist.
  - **Cálculo de hojas (corregido).** El primer cálculo estimaba los renglones del detalle por cantidad de letras, y desperdiciaba espacio: un checklist largo salía en 6 hojas con medias tablas vacías. Ahora el navegador mide cada texto con la misma letra del documento, y el mismo checklist sale en 4 hojas llenas.
  - **Borde rojo que no se iba (corregido).** Al corregir el sub equipo escrito a mano, el borde rojo de error quedaba puesto. Se veía en la captura de la prueba.
  - **Checklist duplicado al volver atrás (corregido; lo encontramos nosotros probando la vista previa, no la IA).** Al volver atrás desde la pantalla de impresión, el navegador llevaba a la firma con el checklist cargado y se podía reenviar. La IA no lo había previsto. Ahora el borrador se vacía al enviar, la confirmación reemplaza a la firma en el historial, y el código de envío es uno por checklist.
  - **Aceptamos** que la meta de 9 h quede fija en esta versión y que la firma de quien recibe siga en papel.
- **Cómo se verificó:**
  - Ejecutamos el SQL dos veces seguidas sobre una copia de la base del Avance 8 con datos: los checklists antiguos quedaron con una actividad y las mismas horas.
  - Pasan las 34 pruebas de políticas del Avance 8 y 15 nuevas.
  - La prueba automática en el navegador pasa 49 revisiones.
  - Revisamos los PDF en tamaño carta (`docs/img/vf/`).
  - La prueba en la dirección publicada se registra antes de las sesiones.

## Encargo 13: Agrupar las observaciones de las sesiones e implementar las mejoras MUST (Avance 9)
**Encargo al agente (contexto, intención, restricciones y verificación):**
- **Contexto:** hicimos 5 sesiones (4 capataces y 1 supervisor) sobre la versión publicada. El facilitador anotó, por participante, si terminó, dónde dudó (con el minuto de la grabación) y las respuestas a las 2 preguntas.
- **Intención:** agrupar las notas en hallazgos por patrón, con sus cuatro atributos, y proponer mejoras para clasificar con MoSCoW. Después, implementar solo las MUST que decidiera el equipo.
- **Restricciones:**
  - La IA no ve las grabaciones ni recibe nombres: trabaja solo con las notas, como «Participante N».
  - Un hallazgo exige 3 o más participantes. Lo demás queda como observación.
  - Conteos, no porcentajes.
  - Se separa lo que hizo cada participante de lo que dijo.
  - **La prioridad la decide el equipo**, no la IA.
  - Las mejoras no cambian el formato oficial, la base de datos ni la API.
- **Verificación:**
  - Cada hallazgo se contrasta con las notas y con el minuto de la grabación.
  - Las mejoras MUST se prueban con revisiones nuevas en la prueba automática, y con la prueba completa para comprobar que nada se rompió.
  - El plan de pruebas se vuelve a correr en la dirección publicada.

**Registro:**
- **Objetivo:** pasar de las notas de 5 sesiones a hallazgos, prioridades y mejoras verificadas.
- **Instrucción entregada:** el encargo de arriba, con las notas de las 5 sesiones, la reunión con el jefe de mantenimiento del mandante, las instrucciones del Avance 9 y el código vigente.
- **Respuesta obtenida:**
  - Un hallazgo (**H1**, 4 de 5, entorpece): dudas en campos y pasos que la app ya explica, porque la ayuda está debajo del campo o no se destaca.
  - Dos observaciones bajo el umbral: la ART en la app (2 de 5) y la duda al imprimir (1 de 5).
  - Una propuesta MoSCoW y los cambios en `src/app.js` y `src/styles.css` para M1 a M4.
- **Qué se aceptó y qué se corrigió:**
  - **El N° de OT como hallazgo propio (corregido).** Lo vieron solo 2 de 5 (P1 y P5), así que no alcanza el umbral. Quedó dentro de H1, que es el mismo problema: la ayuda existía, pero debajo del campo.
  - **«Prefieren el digital» (corregido).** No es un hallazgo de falla y es lo que dijeron, no lo que hicieron. Quedó aparte, como declaración, junto al dato observado: 5 de 5 terminaron.
  - **Los pedidos de la ART (traducidos al problema).** «Poder adjuntar fotos de la ART» se tradujo a «la documentación de la entrega sigue repartida». El equipo lo dejó como WON'T: la ART es un documento del mandante, con su propio formato y sus propias firmas.
  - **Ayuda del sub equipo en Superficie (corregido).** Con M1 hecha, la captura de la prueba mostró que el campo del sub equipo seguía diciendo «Este equipo no tiene sub equipos en el catálogo», aunque en Superficie no hay equipo elegido. Ahora dice «Escribe qué equipo o parte se intervino».
  - **Ayuda debajo del sub equipo escrito a mano (lo encontramos nosotros, no la IA).** Al volver a probar en la dirección publicada, agregamos equipos a Superficie desde el catálogo. Esos equipos no tienen sub equipos, y la indicación para escribirlo a mano seguía **debajo** del campo: el mismo problema de H1, que la IA había corregido solo en la OT y en Superficie. Se aplicó el criterio a todos los campos que se escriben a mano.
  - **Intervenciones del facilitador (agregado por el equipo).** En P2 y P5 se respondió una pregunta. Quedó declarado, y en el análisis cuenta la duda anterior a la respuesta.
  - **Fecha de la reunión y origen del centrado (corregido por el equipo).** El primer borrador de la sección 3 ponía la reunión el 5-12 y le atribuía al jefe de mantenimiento el pedido de centrar los recuadros. Fue el 4-12, y el centrado fue una mejora del equipo. El dato nuevo de la reunión era otro: el intento anterior del mandante, que se dejó porque las fotos saturaban el almacenamiento. Ese dato quedó como fundamento de W1.
  - **El equipo revisó la clasificación MoSCoW completa y no la cambió.**
  - **Aceptamos** las 4 mejoras MUST tal como se propusieron, porque cada una es menos de una sesión de trabajo y responde al único patrón de la ronda. No todo quedó como MUST: hay una SHOULD (inducción de 5 minutos), una COULD (ayuda para imprimir) y una WON'T (ART).
- **Cómo se verificó:**
  - Releímos cada fila de hallazgos contra las notas y el minuto de la grabación.
  - La prueba automática pasa 57 revisiones, 6 de ellas nuevas para H1.
  - El plan completo y los momentos de las sesiones se volvieron a correr en la dirección publicada ([pruebas.md](../pruebas.md), «Segunda ejecución»).

## Encargo 14: Documentación y continuidad (Avance 10)
**Encargo al agente (contexto, intención, restricciones y verificación):**
- **Contexto:** el MVP está publicado y lo usa el Turno A desde las sesiones de diciembre. El README había crecido con cada avance y mezclaba portada, instalación e historia del curso. Faltaban la guía de uso, la guía técnica y lo de la clase 8.1.
- **Intención:** separar tres documentos para tres lectores (README para quien llega, guía de uso para quien opera, guía técnica para quien mantiene) y escribir la continuidad: roadmap por condiciones, mapa de actores, matriz RACI, condiciones para el piloto y su diseño en cinco definiciones.
- **Restricciones:**
  - La guía de uso, en las palabras de capataces y supervisores, ordenada por tareas, sin jerga.
  - Capturas solo con datos inventados.
  - Ninguna clave ni nombre real de usuarios en el repositorio.
  - Los límites, como aviso destacado y no en una nota final.
  - Los datos del turno y del piloto, solo los que dio el equipo; lo que es propuesta se marca como propuesta.
- **Verificación:**
  - Revisar con un script que cada enlace y ancla de los cuatro documentos lleve a un archivo o título que existe.
  - Contrastar cada paso de la guía de uso con los nombres de los botones en `src/app.js`.
  - Prueba del computador ajeno sobre la guía técnica, hecha por alguien que no conoce el proyecto.

**Registro:**
- **Objetivo:** dejar el proyecto legible y repetible sin sus autores, y con su continuidad escrita.
- **Instrucción entregada:** el encargo de arriba, con el README anterior, `docs/arquitectura.md`, `docs/permisos.md`, `docs/validacion.md`, las presentaciones 8.1 y 9.1/9.2 del curso y los datos del turno que entregó Aldo.
- **Respuesta obtenida:** README nuevo, `docs/guia-uso.md`, `docs/guia-tecnica.md` y `docs/continuidad.md`.
- **Qué se aceptó y qué se corrigió:**
  - **El alcance del piloto (corregido por el equipo).** La IA propuso un piloto «con todas las cuadrillas del contrato». Aldo lo acotó al Turno A, que ya lo usa, con su dotación real: por turno, 2 supervisores, 4 capataces mecánicos, 1 de andamio y 1 hidráulico (16 personas en día y noche).
  - **El borrador del checklist (corregido por el equipo).** Para la demo del pitch, la IA asumió que lo escrito quedaba guardado en el navegador. Aldo dijo que no es así; se revisó el código y el borrador vive solo en la pestaña. Quedó como aviso en la guía de uso y como deuda técnica.
  - **La recuperación de contraseña por correo (verificado).** La IA propuso usar correos reales para restablecer contraseñas. Al revisar la documentación de Supabase, su servicio de correo de fábrica no envía a direcciones fuera del equipo del proyecto. Se dejó como deuda técnica, con lo que haría falta.
  - **Las pruebas automáticas (aclarado).** La retroalimentación del Avance 7 pidió subir los scripts o indicar dónde se corrieron. Quedó escrito en la guía técnica que los corrió el agente de IA en su propio entorno, contra una copia local de la base, y que subirlos es un pendiente.
- **Cómo se verificó:**
  - El script de enlaces no encontró rutas ni anclas rotas.
  - Los botones nombrados en la guía de uso coinciden con los de `src/app.js` (Entrar, Siguiente, Firmar, Limpiar, Guardar y enviar, Ver documento para imprimir, Marcar como recibido, Guardar N° de OT, Anular).
  - La prueba del computador ajeno queda pendiente y su tabla, vacía, en la guía técnica, para registrar dónde se trabe quien la haga.

## Encargo 15: Mejoras del programador (enero 2027)
**Encargo al agente (contexto, intención, restricciones y verificación):**
- **Contexto:** con el Turno A usando la app, el programador pidió buscar mejor en la bandeja, filtrar por quien envió, corregir checklists sin SQL, ver las horas hombre por persona, que cada uno cambie su contraseña y ayudarse con el Excel de cumplimiento diario que se llena a mano. Los mecánicos, además, contaron que veían errores recién al imprimir, cuando ya lo habían enviado y no podían corregirlo: pidieron ver la hoja antes de enviar. Y el programador no podía saber si los checklists del 30 eran de verdad del 30 o traían trabajos del 29.
- **Intención:** cerrar dos pendientes de la deuda técnica (cambio de contraseña y edición con registro) y acercar la app al trabajo diario del programador, en un solo PR.
- **Restricciones:**
  - Editar deja rastro: quién, cuándo, qué valor había, cuál quedó y por qué. Nadie borra ni altera ese historial.
  - Los permisos los revisa la base, no solo la pantalla.
  - El formato del documento oficial no cambia.
  - El Excel real tiene nombres de trabajadores: no entra al repositorio ni a las capturas.
- **Verificación:** pruebas contra una copia local de PostgreSQL con PostgREST: de base (permisos y triggers), de servidor (respuestas por rol) y de navegador (cada pantalla nueva), más la regresión del flujo completo.

**Registro:**
- **Objetivo:** que el programador encuentre, corrija y resuma sin salir de la app.
- **Instrucción entregada:** la lista de mejoras elegidas por Aldo, el código del repositorio y una copia del programa semanal en Excel (hojas Lunes a Domingo, Cumplimiento y TOTAL HH).
- **Respuesta obtenida:** búsqueda y filtros nuevos en la bandeja, rango de fechas pedido al servidor, edición con historial, resumen de HH por persona, cambio de contraseña, exportación a CSV con las columnas de las hojas diarias vista previa de la hoja oficial antes de enviar (sin folio y sin botón de imprimir, para que no salga en papel una hoja sin enviar) y aviso de «fecha por revisar» cuando un checklist se envió antes de que empezara su turno o más de un día después.
- **Qué se aceptó y qué se corrigió:**
  - **Turno A/B (propuesta del agente, por confirmar con Aldo).** En la hoja del programa, la columna Turno lleva la letra de la cuadrilla, no día o noche, y la app no la guarda. Como la cuadrilla de día cambia según la semana, al exportar se elige qué letra estuvo de día.
  - **Lo programado (aclarado).** Aviso, tipo y HH programadas vienen de SAP; la exportación llena solo lo real y deja esas columnas vacías.
  - **La fecha del turno noche (error encontrado al revisar el código).** El formulario ponía por defecto la fecha del calendario. Quien llenaba el turno noche de madrugada recibía la fecha del día siguiente: el turno noche del 29 podía quedar como del 30. Ahora la fecha por defecto es la del turno (antes de las 08:00, la del día anterior), la pantalla lo explica y avisa si se elige una fecha posterior al turno actual.
  - **Orden del paso 1 (pedido por Aldo).** La fecha y el turno pasan arriba del área: primero se dice de qué turno es y después dónde se trabajó, como se piensa el reporte.
  - **Orden de la bandeja (pedido por Aldo).** Por defecto se ordena por fecha de envío, como una bandeja de entrada: un checklist atrasado de un turno antiguo aparece arriba en vez de quedar enterrado. Se puede cambiar a fecha del turno para revisar un día completo. Sin rango de fechas, el servidor trae los 200 enviados más recientemente.
  - **Los filtros quedaban de una cuenta a otra (corregido).** Las pruebas mostraron que, al salir y entrar con otra cuenta, la bandeja seguía filtrada por la persona elegida antes. Ahora se limpian al cerrar sesión.
- **Cómo se verificó:**
  - Base: el supervisor y el planificador no pueden editar, ni con la función ni directo a la tabla; el historial no se puede insertar a mano; un capataz no ve el historial de un checklist ajeno.
  - Servidor: 26 casos (rango de fechas, edición por rol, motivo, actividades ajenas, checklist anulado, contraseña corta, igual, actual mala y cambio correcto).
  - Navegador: los filtros, la búsqueda, el rango, el CSV (BOM, separador «;», coma decimal, comillas y fórmulas escapadas), el resumen, la edición con historial y el cambio de contraseña por rol. La regresión del flujo completo pasó sin fallas, incluida la vista previa: muestra las actividades y la firma, no crea ningún checklist y al cerrarla la firma sigue dibujada. Fechas: con el reloj del navegador a las 03:15 del 31, el formulario propone el 30 noche; los checklists enviados antes de su turno o con más de un día de atraso salen marcados y los demás no.
