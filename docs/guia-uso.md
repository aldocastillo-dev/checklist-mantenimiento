# Guía de uso · ReporteMtto

Esta guía es para el **supervisor o capataz** que entrega el checklist de su turno y para el **programador** que lo recibe. Está ordenada por tareas. Las capturas usan cuentas de prueba con datos inventados.

**Dirección:** https://checklist-mantenimiento-src.vercel.app · Se abre en el navegador del teléfono o del computador. No hay que instalar nada.

---

## Supervisor o capataz

### 1. Entrar

1. Abre la dirección en el teléfono.
2. En **Usuario o correo** escribe tu usuario, por ejemplo `jperez`. No hace falta escribir «@example.com»: la app lo agrega sola.
3. Escribe tu contraseña y toca **Entrar**.

La primera vez tienes que entrar con señal. Después la sesión queda abierta en ese teléfono hasta que toques **Salir**.

### 2. Registrar el checklist de tu turno

El checklist tiene tres pasos. **Nada se envía hasta que tocas «Guardar y enviar»**, así que puedes volver atrás y corregir.

**Paso 1 · Área y actividades**

1. Revisa la **fecha y el turno**. Vienen puestos según la hora del teléfono. **El turno noche lleva la fecha del día en que empezó**: el que empieza el 30 a las 20:00 es del 30, aunque lo envíes el 31 de madrugada. Si pones una fecha posterior al turno actual, la app te avisa.
2. Elige el **área**. Si el área no tiene equipos en la lista (por ejemplo, Superficie), escribe dónde fue el trabajo en el campo **Ubicación o equipo**.
3. Para cada actividad, elige el **equipo** y el **sub equipo**. Si no están en la lista, elige **Otro (escribir)** y escríbelo.
4. Escribe el **detalle realizado**. Si ya lo tienes en WhatsApp o en las notas del teléfono, mantén el dedo sobre el texto, toca **Copiar** y aquí **Pegar**.
5. Pon la hora de **inicio** y de **término** en formato de 24 horas (por ejemplo, `14:00`).
6. El **N° de OT** puede quedar vacío si no lo tienes a mano: el programador lo completa después.
7. Si hiciste más de una actividad en la misma área, toca **+ Añadir otra actividad en esta área**.
8. Toca **Siguiente**.

![Paso 1 con dos actividades](img/vf/01-dos-actividades.png)

**Paso 2 · Observaciones y horas**

1. Anota en **observaciones** lo que detectaste y el N° SAP de algún repuesto, si corresponde.
2. Revisa el **número de trabajadores**. La app propone el último que usaste.
3. La duración y las **horas hombre se calculan solas**, y arriba ves tus horas del turno contra la meta de 9 h.
4. Toca **Firmar**.

![Paso 2 con las horas del turno](img/vf/02-horas-del-turno.png)

**Paso 3 · Firma y envío**

1. Firma con el dedo dentro del recuadro. Si te equivocas, toca **Limpiar**.
2. Toca **Ver cómo queda el documento** y revisa la hoja tal como va a salir. Todavía no se envía nada. Si algo está mal, toca **Volver a la firma** y corrige con **Volver**. Tu firma y lo escrito no se pierden.
3. Toca **Guardar y enviar**.
4. Aparece **«Checklist enviado»** con su **folio**. Desde ese momento el programador ya lo tiene.

> [!IMPORTANT]
> Lo que escribes se guarda mientras la página esté abierta. Si recargas la página o la cierras **antes de enviar**, lo escrito se pierde. Después de enviar, el checklist queda guardado.

### 3. Si no hay señal

Si tocas **Guardar y enviar** sin señal, aparece **«Pendiente de envío»**. El checklist queda guardado en el teléfono y se envía solo cuando vuelve la señal, o cuando vuelves a abrir la app con tu cuenta. No borres los datos del navegador mientras tengas checklists pendientes.

### 4. Ver tus checklists, imprimir o anular

- En **Mis checklists** ves solo los que enviaste tú, con su estado: **Enviado**, **Recibido** o **Anulado**.
- Toca **Ver detalle** y luego **Ver documento para imprimir** para sacar la hoja oficial. En el teléfono, toca **Imprimir o guardar PDF** y elige la impresora o **Guardar como PDF**.
- Mientras el programador no lo haya recibido, puedes **anular** un checklist tuyo con un motivo. No se borra: queda anulado, y envías uno nuevo con los datos correctos.
- Si el programador corrigió algo de tu checklist, lo ves al final del detalle, en **Historial de cambios**: qué cambió, quién, cuándo y por qué.

![Mis checklists](img/av8/04-mis-checklists.png)

---

## Programador

### 5. Recibir un checklist

1. En **Bandeja** ves todos los checklists. Para encontrar uno:
   - **Buscar:** escribe el folio, un N° de OT o parte del nombre del equipo.
   - **Estado, Turno, Área y Enviado por:** muestran solo los que coinciden. **Enviado por** es la persona que lo mandó.
   - **Fechas del turno:** elige desde y hasta y toca **Aplicar fechas**, o toca **Últimos 7 días**. Sin fechas, la bandeja muestra los 200 enviados más recientemente.
   - **Ordenar por:** **Fecha de envío** (viene así) pone arriba lo último que llegó, aunque sea de un turno antiguo: así no se te pasa un checklist atrasado. **Fecha del turno** los ordena por el turno que declararon, útil para revisar un día completo.
   - Arriba de la lista ves cuántos checklists hay y cuántas horas hombre suman, sin contar los anulados.
   - Cada tarjeta dice cuándo se **envió**. Si un checklist se envió más de una hora antes de que empezara el turno que dice, o más de un día después de que terminó, sale **⚠** con el motivo y un aviso arriba de la lista. Con **Estado → ⚠ Revisar fecha** ves solo esos. Si la fecha está mal, corrígela con **Editar datos del checklist**.
2. Abre uno con **Ver detalle**.
3. Completa o corrige el **N° de OT de cada actividad** y toca **Guardar N° de OT**.
4. Toca **Marcar como recibido**.
5. Saca la hoja oficial con **Ver documento para imprimir**.

![Bandeja del programador](img/av8/09-bandeja-programador.png)

### 6. Corregir un checklist

Si un checklist llegó con un dato mal escrito (una hora, el N° de trabajadores, el equipo o el detalle), corrígelo tú en vez de anularlo:

1. En el detalle, abre **Editar datos del checklist**.
2. Cambia lo que está mal. Las horas se escriben como 13:30 (también sirve 1330).
3. Escribe el **Motivo del cambio**, por ejemplo «El capataz informó que terminó a las 13:30».
4. Toca **Guardar cambios**. Las horas hombre se recalculan solas.

Cada cambio queda en el **Historial de cambios** del checklist, con tu nombre, la fecha, el motivo y el valor de antes y después. El supervisor que lo envió también lo ve. Un checklist anulado no se edita. Si el error es que se envió dos veces, **anúlalo** con el motivo.

### 7. Resumen de horas hombre y exportar a Excel

- **Resumen de HH** (en el menú o en la bandeja) muestra, por persona, cuántos checklists envió y cuántas horas hombre suman, y una columna por día si eliges 14 días o menos. Usa las fechas y los filtros de la bandeja. Toca un nombre para ver sus checklists.
- **Exportar a Excel (cumplimiento diario)**, en la bandeja, descarga un archivo con una fila por actividad de los checklists que estás viendo, sin los anulados, con las columnas de las hojas diarias del programa (N° Orden, Fecha, Turno, Actividad, Equipo, Encargado, N° Personas Real, Duración Real, HH Real, Estatus y Observaciones). Antes de descargar, elige qué turno (A o B) estuvo de día en esas fechas.
  - El archivo se abre con doble clic en Excel. Para pasar lo real a la hoja del día, copia las filas o búscalas por **N° Orden** con BUSCARV.
  - Las columnas de lo programado (N° Aviso, Tipo, HH Prog.) quedan vacías: vienen de SAP.
  - La HH Real de cada fila es N° de personas × duración de esa actividad, igual que en la hoja del programa. No incluye traslado ni espera.

### 8. Mantener el catálogo de equipos

En **Catálogo** agregas, renombras o quitas áreas, equipos y sub equipos. Quitar un equipo no cambia los checklists antiguos: solo deja de aparecer en las listas. Con **Mostrar también lo quitado** puedes reactivarlo.

![Catálogo de equipos](img/vf/05-catalogo-programador.png)

### 9. Crear una cuenta

Las cuentas las crea el programador en Supabase, no desde la app. Los pasos están en la [guía técnica](guia-tecnica.md#crear-una-cuenta).

---

## Todos

### 10. Cambiar tu contraseña

1. En el menú de arriba, toca **Contraseña**.
2. Escribe tu contraseña actual y dos veces la nueva, de al menos 8 caracteres.
3. Toca **Cambiar contraseña**. Sigues con la sesión abierta; la próxima vez entras con la nueva.

Si olvidaste tu contraseña, pídele al programador que la cambie ([guía técnica](guia-tecnica.md#cambiar-una-contraseña)). Después, cámbiala tú por una que solo tú sepas.

---

## Cuando algo sale mal

| Qué pasa | Qué hacer |
|---|---|
| La app dice que el usuario o la contraseña no son correctos | Revisa que escribiste tu usuario sin espacios. Si olvidaste la contraseña, pídele al programador que la cambie |
| Después de entrar aparece «null null» o te pide un rol | Tu cuenta no tiene perfil. Avísale al programador |
| No te deja pasar al paso siguiente | Falta un campo. La app marca cuál y pone el cursor ahí |
| El área no tiene equipos en la lista | Escribe la ubicación en **Ubicación o equipo** |
| No tienes el N° de OT | Déjalo vacío. Lo completa el programador |
| Sale «Pendiente de envío» | No hay señal. Se envía solo al volver la señal |
| Enviaste un checklist con un error | Anúlalo en **Mis checklists** (si todavía no está recibido) y envía uno nuevo, o avísale al programador para que lo corrija |
| La hoja impresa sale en dos páginas | Usa **Imprimir o guardar PDF** desde la app, en tamaño carta |
| La app no abre o no carga | Revisa la señal y vuelve a intentar. Si sigue, entrega en papel como siempre y avísale al programador |
