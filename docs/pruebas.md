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
| **CA-4 · Flujo completo** | En observaciones escribe «Desgaste en faldón. Repuesto SAP 10023344» y envía | En el detalle del programador y en el documento (recuadro de observaciones) aparece el texto con el N° SAP