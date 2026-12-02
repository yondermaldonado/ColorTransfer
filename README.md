# ColorTransfer CT1
Prototipo educativo de comunicación óptica. No necesita servidor durante el intercambio si la página ya está abierta.

1. Abre index.html en VS Code con Live Server (localhost en el computador).
2. Para usar cámara desde un celular, sirve la página por HTTPS (por ejemplo GitHub Pages). Abre la página en ambos dispositivos antes de desconectarlos de internet. Esta versión incluye una PWA; espera a que termine la preparación offline antes de desconectarte.
3. Prueba primero el botón «Probar sin cámara» con texto o archivo de hasta 1 KB.
4. En el receptor activa la cámara. En el emisor escribe texto o selecciona archivo y pulsa Transmitir. Coloca la pantalla paralela a la cámara y alinea exactamente el cuadrado con el marco; evita reflejos. Pulsa Reiniciar recepción antes de otro mensaje. Detén transmisión cuando termine.

## Protocolo
8×8 celdas; rojo=0, verde=1, azul=2, amarillo=3. Cada cuadro lleva 16 bytes: marca, sesión, índice, total, 11 bytes útiles y CRC-8. Los cuadros se repiten y el receptor guarda bloques válidos sin duplicarlos. El paquete lleva longitud de nombre y contenido, nombre UTF-8 y bytes. El CRC detecta muchos errores, pero no todos ni autentica datos. No hay cifrado ni confirmación automática. Una sesión de 8 bits puede colisionar: reinicia entre envíos.

## Limitaciones
Alineación manual, sin corrección de perspectiva ni calibración de cámara. No validado físicamente. Usa cambios lentos, evita mirar directamente si eres sensible a patrones luminosos. Máximo 1024 bytes de contenido. La simulación comprueba el protocolo, no la cámara. Comunicación óptica y códigos dinámicos ya tienen antecedentes; no se afirma originalidad mundial.

## Versión móvil PWA
Publica todos los archivos de esta carpeta en GitHub Pages (Settings > Pages > Deploy from a branch > main / root). Abre la URL HTTPS en Chrome Android o Safari iOS. Espera el aviso de modo sin conexión. Android: menú > Instalar aplicación o Añadir a pantalla de inicio. iOS: Compartir > Añadir a pantalla de inicio. Abre la app instalada una vez con conexión y luego prueba en modo avión. Elige Enviar o Recibir; Ambos permite usar el simulador. No se ha probado físicamente en celulares. El almacenamiento offline puede ser eliminado por el navegador.

## V3
Marco ajustable, búsqueda de escala y desplazamiento, vista de colores y bloques de 1100 ms. Mantener cámara paralela; no corrige perspectiva ni rotación. Actualizar ambos dispositivos.
