# TailRemote Android

Cliente Android para [TailRemote 2.x](https://github.com/LewisOrton/tailremote), con el APK ya compilado en este repositorio (`TailRemote-Android.apk`).

> **Estado: en pruebas de accesibilidad**
>
> Esta aplicación se encuentra actualmente en fase de pruebas de accesibilidad.
> Se ha aplicado una primera revisión de código y accesibilidad (foco visible,
> contraste, `aria-live`, zoom permitido, `prefers-reduced-motion` y corrección
> del token al escanear QR), pero el estado sigue en pruebas hasta confirmar que
> todo está en perfecto estado y resolver cualquier incidencia detectada.

## Qué incluye

- Escáner de QR de TailRemote (con linterna si el dispositivo la admite).
- Ingreso manual de dirección, IP + token o enlace completo.
- Equipos guardados en el dispositivo.
- Apertura del visor oficial servido por el host TailRemote (a pantalla completa),
  compatible con la autenticación `tr_direct`, señalización WebRTC `/api/offer`,
  H.265/H.264 y controles táctiles.
- Interfaz en español, pensada para Android 10 o superior (`minSdk 29`).

## Instalación

1. Descarga [`TailRemote-Android.apk`](TailRemote-Android.apk) (o desde la raíz del repo).
2. Ábrelo en tu celular Android 10+ y confirma la instalación
   (activa «Instalar apps de origen desconocido» si te lo solicita).
3. En el PC, abre TailRemote y activa **Direct Network** (o conecta ambos equipos
   a la misma tailnet de Tailscale).
4. En la app, pulsa **Escanear QR** o pega la dirección, por ejemplo
   `http://192.168.1.3:7444/?token=RC6MB2`, y pulsa **Conectar**.

Más detalles de uso en [LEEME.txt](LEEME.txt).

## Regenerar el APK

Con Node.js, Android SDK y Java instalados, ejecuta `generar-apk.bat` en Windows.
El APK resultante se guarda como `TailRemote-Android.apk` en la raíz del proyecto.

## Comentarios y avisos

Si encuentras algún problema de accesibilidad o funcionamiento durante las pruebas,
puedes abrir un *issue* en este repositorio con el modelo de dispositivo, versión de
Android y una breve descripción de lo ocurrido. Se atenderá tras la revisión del código.
