# Plan de pruebas y registro de fallas · ReporteMtto (Avance 9)

**Versión probada:** la dirección publicada desde `main`, https://checklist-mantenimiento-src.vercel.app (versión final con los ajustes de las pruebas previas, PR #13 del 3-12-2026).
**Dónde se corre:** en el teléfono, con las cuentas de prueba de supervisor y de programador.
**Cuándo:** antes de la primera sesión con usuarios. Se vuelve a correr **entero** después de implementar las mejoras MUST, no solo lo corregido.
**Estados:** Pasa · Falla (con su Issue).

Los criterios de aceptación salen de las historias del flujo principal ([historias.md](historias.md)), ajustados a la versión final ([validacion.md](validacion.md), sección 0). Cada criterio tiene tres filas: el flujo completo, un camino alternativo o de error, y un caso límite.

## Criterios de aceptación

| Criterio | Historia | Qué promete |
|---|---|---|
| CA-1 | HU-01 | El supervisor o capataz envía un checklist de un área con una o varias actividades y recibe un folio |
| CA-2 | HU-01 | Sin señal, el checklist queda guardado en el teléfono y se envía solo al volver la señal |
| CA-3 | HU-01 | Mientras reporta, ve sus horas del turno contra la meta de 9 h |
| CA-4 | HU-02 | Lo anotado en observaciones (incluido el N° SAP de un repuesto) llega al programador y sale en el documento |
| CA-5 | HU-03 | El checklist queda firmado: sin firma no se envía, y la firma queda guardada |
| CA-6 | HU-04 | El programador recibe el checklist y completa o corrige el N° de OT de cada actividad |
| CA-7 | HU-04 | Cualquiera que puede ver el checklist saca el documento en el formato oficial, para imprimir o guardar como PDF |
| CA-8 | Avance 8 | Cada rol ve y hace solo lo que le corresponde |

## Plan

| Elemento evaluado | Situación inicial y acción | Resultado esperado (observable) | Estado |
|---|---|---|---|
| **CA-1 · Flujo completo** | Cuenta de capataz recién creada, con señal. Elige Chancado, completa una actividad, toca «+ Añadir otra actividad en esta área», completa la segunda, sigue, firma y toca «Guardar y enviar» | «Checklist enviado» con folio, «2 actividades» y las horas hombre. En «Mis checklists» aparece el folio como «Enviado» | Pasa |
| CA-1 · Error | En la actividad 2 deja vacío el detalle y toca «Siguiente» | Aviso «Escribe lo que se hizo en la actividad…» junto al campo, no avanza y la actividad 1 sigue resumida arriba | Pasa |
| CA-1 · Límite | Hora de término igual a la de inicio en una actividad; después, una actividad de turno noche de 22:00 a 01:00 | Con horas iguales: aviso «La hora de término no puede ser igual…». La de 22:00 a 01:00 se acepta como 3 h | Pasa |
| **CA-2 · Flujo completo** | Con la app abierta en P3 (firma), activa el **modo avión**, firma y toca «Guardar y enviar» | «Checklist guardado · Pendiente de envío · Se enviará al recuperar señal» | Pasa |
| CA-2 · Error / recuperación | Desactiva el modo avión con la app abierta | Aviso «Volvió la señal: se envió 1 checklist pendiente»; en «Mis checklists» aparece con folio | Pasa |
| CA-2 · Límite | Con un pendiente guardado (modo avión), cierra Chrome, quita el modo avión y vuelve a abrir la app | El pendiente se envía solo al abrir, **una sola vez** (un solo folio nuevo en la lista) | Pasa |
| **CA-3 · Flujo completo** | Turno sin checklists previos. Dos actividades que suman 3 h 30 min y 30 min de bloqueo; mira la pantalla 2 | «Con este checklist llevas 4 h de 9 h · Te faltan 5 h» | Pasa |
| CA-3 · Alternativo | Después de enviar, crea otro checklist del mismo turno con 5 h 30 min | La pantalla 2 suma ambos: «9 h 30 min de 9 h · Meta completa + 30 min extra», y deja enviar | Pasa |
| CA-3 · Límite | Cambia la fecha del checklist a otro día | Las horas del otro día no se suman: el contador parte solo con este checklist | Pasa |
| **CA-4 · Flujo completo** | En observaciones escribe «Desgaste en faldón. Repuesto SAP 10023344» y envía | En el detalle del programador y en el documento (recuadro de observaciones) aparece el texto con el N° SAP | Pasa |
| CA-4 · Alternativo | Deja las observaciones vacías y envía | Se envía; en el detalle dice «—» y en el documento el recuadro queda vacío | Pasa |
| CA-4 · Límite | Pega en observaciones un texto de unos 1000 caracteres | Se envía; en el documento el recuadro crece en la última hoja y nada se sale de la hoja | Pasa |
| **CA-5 · Flujo completo** | Firma con el dedo y envía | En el detalle (como programador) se ve la firma; en el documento sale en el recuadro FIRMA de quien entrega | Pasa |
| CA-5 · Error | Toca «Guardar y enviar» sin firmar | Aviso «Falta tu firma…» y no envía | Pasa |
| CA-5 · Límite (repetición) | Después de enviar, abre el documento, toca «Imprimir», vuelve atrás varias veces | No vuelve a la pantalla de firma y no aparece un checklist duplicado (falla F-1, ya corregida) | Pasa |
| **CA-6 · Flujo completo** | Programador abre el folio de CA-1, escribe la OT de la actividad 1 (9 dígitos) y toca «Marcar como recibido» | «Recibido ✓»; la OT queda en la actividad 1 y la actividad 2 sigue igual | Pasa |
| CA-6 · Error | Escribe una OT de 5 dígitos y toca «Marcar como recibido» | Aviso «El N° de OT tiene 9 dígitos…» junto a esa actividad, y no lo recibe | Pasa |
| CA-6 · Límite | Ya recibido, borra la OT de una actividad y toca «Guardar N° de OT» | «N° de OT guardado»; la actividad queda «(vacío)» | Pasa |
| **CA-7 · Flujo completo** | Capataz, en la confirmación, toca «Ver documento para imprimir» → «Imprimir o guardar PDF» → «Guardar como PDF» | PDF tamaño carta con el logo, «Hoja 1 de 1», las 2 actividades, la firma y las horas | Pasa |
| CA-7 · Alternativo | Programador abre un folio recibido y toca «Ver documento para imprimir o guardar PDF» | El documento muestra las OT actualizadas | Pasa |
| CA-7 · Límite | Checklist con 3 actividades de detalle muy largo | Varias hojas con «Hoja X de Y»; cada hoja trae las horas de sus actividades y el total; las observaciones van en la última | Pasa |
| **CA-8 · Flujo completo** | Entra como capataz y como programador | El capataz ve «Nuevo checklist» y «Mis checklists» (solo los suyos); el programador ve «Bandeja» y «Catálogo» | Pasa |
| CA-8 · Error (persona equivocada) | Con el capataz, escribe en la dirección `#/ver/N` con el folio de otra persona | «No encontrado · Ese checklist no existe o no tienes acceso a él» | Pasa |
| CA-8 · Límite | Con el capataz, escribe `#/catalogo` en la dirección | Vuelve a su pantalla de inicio; no ve el catálogo | Pasa |

## Registro de fallas

Cada falla se registra como **Issue** en GitHub con los seis campos de la ficha: título, dónde, pasos, resultado (esperado y obtenido), evidencia y estado. La plantilla está en `.github/ISSUE_TEMPLATE/falla.md`.

| N° | Título | Dónde | Severidad | Estado | Issue |
|---|---|---|---|---|---|
| F-1 | Al volver atrás desde la impresión se podía reenviar el checklist (duplicado) | Vista previa de `dev`, Android con Chrome | Entorpece (duplica datos) | Cerrado y verificado (3-12-2026) | [#15](https://github.com/aldocastillo-dev/checklist-mantenimiento/issues/15) (cerrado) |
| F-2 | Al imprimir un checklist de 1 hoja desde el iPhone sale una 2.ª página en blanco | Dirección publicada, iPhone con Safari | Estético (sobra una hoja) | Cerrado y verificado (3-12-2026) | [#16](https://github.com/aldocastillo-dev/checklist-mantenimiento/issues/16) (cerrado) |
| F-3 | En el iPhone, el final de la hoja (registro de horas) pasa a una 2.ª página | Dirección publicada, iPhone con Safari (iOS 18.7) | Entorpece (el documento sale en 2 páginas) | Cerrado y verificado (3-12-2026) | [#17](https://github.com/aldocastillo-dev/checklist-mantenimiento/issues/17) (cerrado) |

**Ficha F-1** (registrada como Issue [#15](https://github.com/aldocastillo-dev/checklist-mantenimiento/issues/15)):
- **Título:** Al volver atrás desde la pantalla de impresión se puede enviar el mismo checklist otra vez.
- **Dónde:** vista previa de `dev` (versión final), Android con Chrome, cuenta de supervisor.
- **Pasos:**
  1. Enviar un checklist.
  2. En la confirmación, tocar «Ver documento para imprimir» y después «Imprimir».
  3. En la pantalla de impresión de Chrome, volver atrás.
  4. Tocar «Guardar y enviar».
- **Resultado esperado:** no se puede volver a la firma de un checklist ya enviado. **Resultado obtenido:** aparecía la pantalla de firma con el checklist cargado, y al enviar se creaba otro folio con los mismos datos.
- **Evidencia:** el folio duplicado en «Mis checklists», anulado después con el motivo «Duplicado por prueba».
- **Estado:** cerrado y verificado.
  - **Corrección:** al enviar, el borrador se vacía; la confirmación reemplaza a la firma en el historial; el código de envío es uno por checklist.
  - **Verificación:** la prueba automática vuelve atrás tres veces después de enviar, y se repitió a mano en la dirección publicada.

**Ficha F-2** (registrada como Issue [#16](https://github.com/aldocastillo-dev/checklist-mantenimiento/issues/16)):
- **Título:** Al imprimir un checklist de una hoja desde el iPhone, sale una segunda página en blanco.
- **Dónde:** dirección publicada, iPhone (iOS 18) con Safari, cuenta de supervisor, fila CA-7.
- **Pasos:**
  1. Enviar un checklist de 2 actividades.
  2. Tocar «Ver documento para imprimir» y después «Imprimir o guardar PDF».
  3. Guardar como PDF.
- **Resultado esperado:** un PDF de 1 página («Hoja 1 de 1»). **Resultado obtenido:** un PDF de 2 páginas: la primera con el documento completo y la segunda en blanco, con la dirección y la fecha que agrega Safari.
- **Evidencia:** el PDF guardado desde el iPhone (folio de prueba, anulado después).
- **Estado:** cerrado y verificado.
  - **Causa:** la hoja medía exactamente el alto de una carta (279 mm), pero Safari no respeta los márgenes que pide la página y agrega los suyos. La hoja no cabía y el resto pasaba a otra página.
  - **Corrección:** al imprimir, la hoja usa el área útil de la página (márgenes de 10 mm) y su alto se ajusta al contenido (unos 245 mm).
  - **Verificación:** la prueba automática imprime con los márgenes de Chrome y con márgenes tipo Safari (16 mm). Un checklist de 1 hoja da 1 página, y uno de 4 hojas da 4 páginas. Con el estilo anterior, la misma prueba daba 2 y 8.

**Ficha F-3** (registrada como Issue [#17](https://github.com/aldocastillo-dev/checklist-mantenimiento/issues/17)):
- **Título:** En el iPhone, la última parte del documento (registro de horas) se imprime en una segunda página.
- **Dónde:** dirección publicada después de corregir F-2, iPhone con Safari (iOS 18.7), cuenta de supervisor, fila CA-7.
- **Pasos:**
  1. Enviar un checklist de 2 actividades con detalles de 3 a 5 renglones y observaciones.
  2. Tocar «Ver documento para imprimir» y después «Imprimir o guardar PDF».
  3. Guardar como PDF.
- **Resultado esperado:** 1 página. **Resultado obtenido:** 2 páginas. La primera llega hasta las indicaciones finales; la segunda trae la última indicación y el registro de horas.
- **Evidencia:** el PDF guardado desde el iPhone (folio 33, de una prueba previa a las sesiones).
- **Estado:** cerrado y verificado.
  - **Segunda prueba en el iPhone (folio 34):** ya sale en 1 página. Pero al achicar al 88 %, Safari borró las líneas de la tabla y de algunos recuadros, porque quedaban de menos de 1 píxel.
  - **Ajuste:** en iPhone y iPad, esas líneas se imprimen más gruesas (0,4 mm), para que al 88 % sigan midiendo al menos 1 píxel.
  - **Verificación final (3-12-2026, folio 35):**
    - En el iPhone (Safari, iOS 18.7.8), el PDF sale en **1 página**, con todas las líneas de la tabla, la firma y el registro de horas.
    - El mismo checklist en Android (Chrome) también sale en 1 página, a tamaño completo.
  - **Causa:** el PDF de Safari muestra que su área útil en carta es de unos 185 × 252 mm, más chica que la que pide la página, y que no se puede cambiar. Además, Safari les agregaba un renglón invisible a las líneas vacías de la tabla, y la tabla crecía.
  - **Corrección:** las líneas vacías ya no tienen renglón ni relleno, así que miden lo mismo en todos los navegadores. En iPhone y iPad, la hoja se imprime al 88 % (206 mm de ancho, que quedan en 181 mm).
  - **Verificación:** la prueba automática imprime también con el área útil del iPhone y con el renglón invisible de Safari, que es el peor caso. Con el estilo anterior, un checklist de 1 hoja daba 2 páginas; con la corrección da 1, y queda espacio libre al final de la página.

## Resultado de la ejecución

**Ejecución del 4-12-2026, antes de la primera sesión.**
- **Quién y dónde:** lo corrió un integrante del equipo en la dirección publicada desde `main` (PR #13), con las cuentas de prueba de supervisor y programador. Las pruebas sin señal (CA-2) se hicieron con el modo avión del teléfono.
- **Cómo:** las 24 filas se agruparon en 20 pasos (13 con la cuenta de supervisor y 7 con la de programador), para no crear un checklist por fila. Al final, los checklists de prueba (folio 43 y siguientes) se anularon con el motivo «Prueba del plan».
- **Resultado: 24 de 24 filas pasan.** No se abrieron fallas nuevas.
- **Fallas anteriores:** F-1, F-2 y F-3, encontradas en las pruebas previas, están cerradas y verificadas. F-2 y F-3 se verificaron imprimiendo desde un iPhone real.
- **Definición de terminado:** con este resultado se cumple antes de las sesiones. Desde aquí, la versión publicada no cambia hasta terminar la ronda.

### Segunda ejecución, después de las mejoras MUST (hallazgo H1)

**Versión:** la dirección publicada desde `main` después de los PR [#18](https://github.com/aldocastillo-dev/checklist-mantenimiento/pull/18) y [#19](https://github.com/aldocastillo-dev/checklist-mantenimiento/pull/19) (mejoras MUST del hallazgo H1).

**1. La prueba que detectó cada problema** (los momentos de las sesiones, repetidos en el teléfono):

| Momento de la sesión | Qué se comprueba ahora | Resultado |
|---|---|---|
| P5 1:50 · Superficie | Al elegir Superficie aparece un solo campo «Ubicación o equipo», destacado y con la ayuda arriba. Si queda vacío, «Siguiente» avisa «Escribe dónde fue el trabajo» | **Pasa** (10-12-2026). Después, el programador agregó 2 equipos a Superficie desde el catálogo; la indicación de los campos que se escriben a mano se subió arriba del campo (validacion.md, sección 6) |
| P1 2:10 y P5 1:50 · N° de OT | La ayuda «¿No lo tienes a mano? Déjalo vacío…» se ve **antes** del campo. Enviar con la OT vacía funciona | **Pasa** (10-12-2026) |
| P2 1:25 · pegar el reporte | La ayuda del detalle dice cómo pegar desde WhatsApp. Pegar un texto copiado de WhatsApp funciona | **Pasa** (10-12-2026) |
| P4 3:50 · pasar de pantalla | Bajo «Siguiente» y «Firmar» se lee «Todavía no se envía nada…». «‹ Atrás» vuelve sin perder lo escrito | **Pasa** (10-12-2026) |

**2. El plan completo (24 filas en 20 pasos, como en la primera ejecución):** corrido el 10-12-2026 en la dirección publicada, con las cuentas de prueba de supervisor y programador. **24 de 24 pasan.** No se abrieron fallas nuevas, y los checklists de prueba se anularon con el motivo «Prueba del plan».

**Prueba automática (10-12-2026):** 57 de 57 revisiones pasan (51 anteriores más 6 de H1).
