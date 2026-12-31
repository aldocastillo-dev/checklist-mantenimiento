# Continuidad · ReporteMtto

ReporteMtto ya se usa en el **Turno A** (7x7, día y noche) desde las sesiones de validación del 4 y 5 de diciembre de 2026. El paso siguiente es un **piloto formal en ese turno, del 4 al 31 de enero de 2027**, que se pidió en la presentación del 18 de diciembre. Este documento dice quién lo sostiene, qué falta para el piloto y cómo se va a medir.

> [!IMPORTANT]
> Todo lo crítico depende hoy de una sola persona: Aldo Castillo crea las cuentas, mantiene el catálogo y es dueño de las cuentas de GitHub, Vercel y Supabase. La primera condición de continuidad es que eso deje de ser así.

## Roadmap de continuidad

Ordenado por condiciones, no por fechas.

| Con lo que hay hoy | Requiere que alguien asuma un rol | Requiere presupuesto |
|---|---|---|
| Seguir usándolo en el Turno A y completar las 16 cuentas (hoy hay 14) | Designar a un responsable de cuentas, catálogo y respaldos, con horas reconocidas | Supabase Pro y Vercel Pro: unos US$ 45 al mes |
| Exportar los datos a mano cada semana | Pasar las cuentas de servicio a un correo de la empresa | Servidor de correo propio para recuperar contraseñas (hay opciones gratuitas con límite diario) |
| Que cada persona cambie su contraseña inicial en la app (la pantalla ya existe) | Una inducción de 5 minutos para cada cuadrilla nueva (S1 del tablero MoSCoW) | Extender al contraturno: más cuentas y su propia inducción |
| Fijar con el Turno A el día en que deja de usarse la hoja en papel | Hacer la prueba del computador ajeno ([guía técnica](guia-tecnica.md#prueba-del-computador-ajeno)) | Fotos de la ART (W1), solo si el mandante lo pide: necesita almacenamiento de archivos |

## Mapa de actores

| Actor | Poder · interés | Qué necesita para decir que sí | Estrategia |
|---|---|---|---|
| Jefatura de Sigma S.A. (administrador del contrato) | Alto · alto | Saber qué problema resuelve y cuánto cuesta: unos US$ 45 al mes y un responsable | Gestionar de cerca: se le hizo el pedido del piloto |
| Ingeniero jefe de mantenimiento de Codelco (mandante) | Alto · alto | Que la hoja salga en el formato oficial, con los mismos datos. Ya lo aprobó el 4-12-2026 | Gestionar de cerca: informarle el resultado del piloto |
| Supervisores y capataces del Turno A | Bajo · alto | Que les ahorre trabajo y puedan usarlo sin pedir ayuda | Acompañar de cerca: inducción, ayuda en el turno, recoger sus dudas |
| Programador (Aldo Castillo) | Medio · alto | Recibir los checklists a tiempo y no transcribir; tener horas para mantener el sistema | Acompañar de cerca: hoy es quien opera y administra |
| Quien aloja y da accesos (informática de Sigma, o quien cumpla ese papel; por confirmar si existe) | Alto · bajo | Que no le sume riesgo ni trabajo imprevisto | Mantener satisfecho: cuentas a nombre de la empresa, claves fuera del código |
| Contraturno | Bajo · bajo hoy | Saber qué cambia si se extiende, antes de que pase | Informar: sigue en papel durante el piloto |

## Quién responde por cada tarea

Matriz RACI de las tres tareas que sí o sí hay que sostener. **R** ejecuta, **A** aprueba y responde, **C** se consulta, **I** se informa.

| Tarea | Responsable (R) | Aprueba (A) | Se consulta (C) | Se informa (I) |
|---|---|---|---|---|
| Crear y dar de baja cuentas; mantener el catálogo de equipos | Programador | Jefatura de Sigma | Supervisores del turno | Capataces |
| Mantener el servicio: pagos, respaldo semanal, avisar si se cae | Responsable designado (hoy, el programador) | Jefatura de Sigma | Informática de Sigma, si existe | Usuarios del Turno A |
| Recibir cada checklist, completar la OT y resolver correcciones | Programador | Supervisor del turno | Capataz que lo envió | Ingeniero jefe de mantenimiento de Codelco |

**Lo que se mide como uso real:** cuántos checklists del Turno A salen por la app frente a los que siguen en papel, por semana, contados por el programador.

## Condiciones para pasar a piloto

| Condición | Estado |
|---|---|
| El flujo principal funciona en la dirección publicada | Cumplida (plan de pruebas 24 de 24, dos ejecuciones) |
| Validado con usuarios del perfil | Cumplida (5 sesiones, 5 de 5 terminaron el reporte) |
| El mandante acepta la hoja de la app | Cumplida (ingeniero jefe de mantenimiento, 4-12-2026) |
| Cuentas para las 16 personas del Turno A | En curso (14 de 16) |
| Cada persona cambia su contraseña inicial | Pendiente: la pantalla **Contraseña** ya está en la app; falta que cada uno la use |
| Planes pagados de servidor | Pendiente (decide la jefatura de Sigma) |
| Responsable designado y cuentas a nombre de la empresa | Pendiente |
| Respaldo semanal de los datos | Pendiente (exportación manual) |
| Fecha de corte del papel en el Turno A | Pendiente (acordar con los supervisores) |
| Medición del tiempo de llenado a mano, como punto de comparación | Pendiente (primera semana del piloto) |

## Diseño del piloto

| Definición | Piloto en el Turno A, del 4 al 31 de enero de 2027 |
|---|---|
| Objetivo | Comprobar que el Turno A puede entregar el checklist solo por la app, como entrega oficial, durante cuatro semanas |
| Indicadores | Checklists por app frente a checklists en papel, por semana · tiempo de llenado · tiempo entre el fin del turno y la recepción del programador · checklists anulados por error |
| Punto de comparación | Hoy: hoja a mano, que llega de 1 a 2 días después. El tiempo de llenado a mano se cronometra en 5 hojas durante la primera semana |
| Resultado esperado (propuesta del equipo) | Desde la segunda semana, todos los checklists del Turno A por app; el programador los recibe dentro del mismo turno; el llenado en la app no toma más tiempo que la hoja |
| Instrumento | Registros de la app (fecha y hora de cada envío y recepción, folios, anulaciones), conteo de hojas en papel que hace el programador y cronometraje de 5 llenados en cada forma |

**Salidas posibles al 31 de enero:** si se cumple lo esperado, se extiende al contraturno. Si muestra dónde falla, se corrige y se repite. Si no se cumple, se detiene con lo aprendido por escrito. Ninguna de las tres es un fracaso si queda registrada.

## Paquete de traspaso

| Pieza | Estado |
|---|---|
| Cuentas de GitHub, Vercel y Supabase a nombre de la empresa, no de una persona | Pendiente |
| Repositorio revisado antes de transferirlo (permisos de colaboradores y dirección publicada) | Pendiente |
| Claves rotadas el día en que alguien deja el proyecto | Pendiente: procedimiento en la [guía técnica](guia-tecnica.md#rotar-claves-y-dar-de-baja) |
| Registro de por qué está así: decisiones y limitaciones conocidas | Hecho: [arquitectura.md](arquitectura.md#decisiones-de-arquitectura-adr), [guía técnica](guia-tecnica.md#deuda-técnica) y [validacion.md](validacion.md) |
