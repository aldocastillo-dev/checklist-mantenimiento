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

1. Elige el **área**. Si el área no tiene equipos en la lista (por ejemplo, Superficie), escribe dónde fue el trabajo en el campo **Ubicación o equipo**.
2. Para cada actividad, elige el **equipo** y el **sub equipo**. Si no están en la lista, elige **Otro (escribir)** y escríbelo.
3. Escribe el **detalle realizado**. Si ya lo tienes en WhatsApp o en las notas del teléfono, mantén el dedo sobre el texto, toca **Copiar** y aquí **Pegar**.
4. Pon la hora de **inicio** y de **término** en formato de 24 horas (por ejemplo, `14:00`).
5. El **N° de OT** puede quedar vacío si no lo tienes a mano: el programador lo completa después.
6. Si hiciste más de una actividad en la misma área, toca **+ Añadir otra actividad en esta área**.
7. Toca **Siguiente**.

![Paso 1 con dos actividades](img/vf/01-dos-actividades.png)

**Paso 2 · Observaciones y horas**

1. Anota en **observaciones** lo que detectaste y el N° SAP de algún repuesto, si corresponde.
2. Revisa el **número de trabajadores**. La app propone el último que usaste.
3. La duración y las **horas hombre se calculan solas**, y arriba ves tus horas del turno contra la meta de 9 h.
4. Toca **Firmar**.

![Paso 2 con las horas del turno](img/vf/02-horas-del-turno.png)

**Paso 3 · Firma y envío**

1. Firma con el dedo dentro del recuadro. Si te equivocas, toca **Limpiar**.
2. Toca **Guardar y enviar**.
3. Aparece **«Checklist enviado»** con su **folio**. Desde ese momento el programador ya lo tiene.

> [!IMPORTANT]
> Lo que escribes se guarda mientras la página esté abierta. Si recargas la página o la cierras **antes de enviar**, lo escrito se pierde. Después de enviar, el checklist queda guardado.

### 3. Si no hay señal

Si tocas **Guardar y enviar** sin señal, aparece **«Pendiente de envío»**. El checklist queda guardado en el teléfono y se envía solo cuando vuelve la señal, o cuando vuelves a abrir la app con tu cuenta. No borres los datos del navegador mientras tengas checklists pendientes.

### 4. Ver tus checklists, imprimir o anular

- En **Mis checklists** ves solo los que enviaste tú, con su estado: **Enviado**, **Recibido** o **Anulado**.
- Toca **Ver detalle** y luego **Ver documento para imprimir** para sacar la hoja oficial. En el teléfono, toca **Imprimir o guardar PDF** y elige la impresora o **Guardar como PDF**.
- Mientras el programador no lo haya recibido, puedes **anular** un checklist tuyo con un motivo. No se borra: queda anulado, y envías uno nuevo con los datos correctos.

![Mis checklists](img/av8/04-mis-checklists.png)

---

## Programador

### 5. Recibir un checklist

1. En **Bandeja** ves todos los checklists del turno. Puedes filtrar por estado, turno y equipo.
2. Abre uno con **Ver detalle**.
3. Completa o corrige el **N° de OT de cada actividad** y toca **Guardar N° de OT**.
4. Toca **Marcar como recibido**.
5. Saca la hoja oficial con **Ver documento para imprimir**.

![Bandeja del programador](img/av8/09-bandeja-programador.png)

Si un checklist llegó con un error que no es la OT, **anúlalo** con el motivo y pide al supervisor que envíe uno nuevo.

### 6. Mantener el catálogo de equipos

En **Catálogo** agregas, renombras o quitas áreas, equipos y sub equipos. Quitar un equipo no cambia los checklists antiguos: solo deja de aparecer en las listas. Con **Mostrar también lo quitado** puedes reactivarlo.

![Catálogo de equipos](img/vf/05-catalogo-programador.png)

### 7. Crear una cuenta o cambiar una contraseña

Las cuentas las crea el programador en Supabase, no desde la app. Los pasos están en la [guía técnica](guia-tecnica.md#crear-una-cuenta).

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
| Enviaste un checklist con un error | Anúlalo en **Mis checklists** (si todavía no está recibido) y envía uno nuevo. Si ya está recibido, avísale al programador |
| La hoja impresa sale en dos páginas | Usa **Imprimir o guardar PDF** desde la app, en tamaño carta |
| La app no abre o no carga | Revisa la señal y vuelve a intentar. Si sigue, entrega en papel como siempre y avísale al programador |
