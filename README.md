# ReporteMtto · Checklist digital de entrega de trabajos de mantenimiento

**Qué hace:** el supervisor o capataz completa en el teléfono, en terreno, el checklist de entrega de trabajos de su turno: área, actividades, horario, observaciones y firma. Al enviarlo, el programador lo recibe al tiro con su folio, y sale la hoja en el **formato oficial del contrato**, lista para imprimir o guardar como PDF.

**Dirección:** https://checklist-mantenimiento-src.vercel.app

> [!NOTE]
> Es un **MVP** (producto mínimo viable), no un producto terminado. Desde diciembre de 2026 lo usa el **Turno A** (7x7, día y noche) del contrato 4600028079 de Sigma S.A. con Codelco, y corre en planes gratuitos. Lo siguiente es un piloto formal en ese turno: ver [continuidad](docs/continuidad.md).

## Por qué es útil

La hoja de entrega se llenaba a mano al cierre de cada turno de 12 horas y llegaba al programador **uno o dos días después**, con menos detalle del que el capataz ya había contado por WhatsApp. Eso atrasa la notificación de horas hombre, las firmas del mandante y el cierre de las órdenes en SAP.

Con ReporteMtto:
- el capataz llena la hoja en terreno, aunque no haya señal, y pega el detalle que ya tenía en WhatsApp;
- el programador la tiene al enviarse, con su folio, y pasa de transcribir a revisar;
- la hoja sale en el mismo formato que el mandante ya recibe. El ingeniero jefe de mantenimiento de Codelco aprobó recibirla el 4-12-2026.

Validación: 5 de 5 capataces y supervisores completaron un reporte real en las sesiones de diciembre ([validacion.md](docs/validacion.md)).

## Cómo empezar a usarlo

- **Para usar la app:** [guía de uso](docs/guia-uso.md), por tareas y con capturas.
- **Para instalarlo, mantenerlo o recibirlo:** [guía técnica](docs/guia-tecnica.md), con los pasos desde cero, las piezas, las decisiones y la deuda técnica.
- **Para que siga existiendo:** [continuidad](docs/continuidad.md), con el roadmap, los actores, quién responde por qué y el diseño del piloto.

Las cuentas las crea el programador en Supabase. Las cuentas de prueba (un supervisor y un programador, con datos inventados) se enviaron por correo a la profesora y no están en el repositorio.

## Qué no hace

> [!WARNING]
> Límites conocidos, decididos y no olvidados:
> - No se conecta con SAP: el programador sigue cargando horas y OT a mano.
> - No reemplaza la firma de quien recibe: se firma sobre la hoja impresa.
> - Cada persona cambia su contraseña en la app, pero si la olvida no hay recuperación por correo: se la cambia el programador.
> - La exportación a Excel llena las columnas de lo real; lo programado (aviso, tipo, HH programadas) sigue viniendo de SAP.
> - Sin señal, el checklist queda guardado en el navegador del teléfono. Si se borran los datos del navegador antes de recuperar señal, se pierde.
> - No cubre la ART ni otras especialidades (eléctrica, instrumentación).
>
> La lista completa, con lo que haría falta, está en la [deuda técnica](docs/guia-tecnica.md#deuda-técnica).

## Quién lo mantiene y dónde pedir ayuda

- **Mantiene:** Aldo Castillo (programador del Turno A), mientras no se designe a un responsable de la empresa ([continuidad](docs/continuidad.md)).
- **Ayuda:** problemas de cuenta o contraseña, con el programador del turno. Errores de la app, como un *issue* en este repositorio, con la plantilla «Falla».
- **Equipo 1:** Aldo Castillo, Felipe Narbona, Sebastián Narbona y Bastian Garay. Curso «Ingeniería Digital en Acción: Datos, IA y MVPs», USACH, segundo semestre de 2026.

---

## Entregables del curso

| Entregable | Dónde |
|---|---|
| Avances 1 y 2: propuesta de valor, alcance, caso de uso, maqueta y roadmap | [docs/unidad1/](docs/unidad1/) |
| Avance 3: repositorio, bitácora de IA y estructura de datos | [docs/bitacora-ia/](docs/bitacora-ia/bitacora.md), [docs/datos/](docs/datos/estructura_datos.md) |
| Avance 4: historias de usuario y wireframes | [docs/historias.md](docs/historias.md), [docs/wireframes/](docs/wireframes/) |
| Avance 5: prototipo navegable y análisis ético | [docs/prototipo.md](docs/prototipo.md), [docs/etica.md](docs/etica.md) |
| Avance 6: diseño de la prueba de usuarios | [docs/prueba-usuarios.md](docs/prueba-usuarios.md), [docs/pauta-validacion.md](docs/pauta-validacion.md) |
| Avance 7: arquitectura y prueba de concepto | [docs/arquitectura.md](docs/arquitectura.md), [video](https://drive.google.com/file/d/1fCneYLfVQAqYovRSSEhnulLa-g8c7d4w/view?usp=sharing) |
| Avance 8: robustecimiento, seguridad y permisos | [docs/robustecimiento.md](docs/robustecimiento.md), [docs/permisos.md](docs/permisos.md), [video](https://drive.google.com/file/d/1zx30zcUWArH9PtxbNA_qnzs5N7kAJwaV/view?usp=sharing) |
| Avance 9: validación con usuarios y mejoras priorizadas | [docs/validacion.md](docs/validacion.md), [docs/pruebas.md](docs/pruebas.md), [tablero MoSCoW](https://github.com/users/aldocastillo-dev/projects/1); grabaciones y consentimientos en la [carpeta del curso](https://drive.google.com/drive/folders/1xUMmAzuUd8zHfFdO2za4FOIMcH-MpuJA?usp=sharing) (subcarpeta Equipo 1, solo cuenta USACH) |
| Avance 10: documentación y continuidad | Este README, [guía de uso](docs/guia-uso.md), [guía técnica](docs/guia-tecnica.md), [continuidad](docs/continuidad.md) |

Diseño de la versión final y lo que queda para la próxima: [docs/diseno-version-final.md](docs/diseno-version-final.md).
