# Control de pilas FAS
Proyecto estático para Cloudflare Pages con una función de consulta a Dropbox.

## Publicación
Subir el contenido de esta carpeta a un repositorio GitHub. En Cloudflare crear un proyecto **Pages** conectado al repositorio. Framework: None. Comando de compilación: vacío (o `exit 0`). Directorio de salida: `.`. Mantener `functions/` en la raíz del repositorio.
En Settings > Variables and Secrets del proyecto Pages, configurar para Production:
- RECIBO_URL: enlace de Dropbox del XLSB
- MEDICIONES_URL: enlace de Dropbox del JSON
Usar secretos si se desea mantener los enlaces privados. Volver a desplegar después de configurar las variables.
La función sirve únicamente las dos fuentes configuradas. El sitio y sus endpoints son públicos por defecto. Si los datos son confidenciales, proteger todo el dominio con Cloudflare Access antes de publicar.

## Cruce
Hoja RECIBO, tipo_remito = entrada, nombre_fas (si está vacío, origen), pila_origen, metros_cubicos. JSON registros con predio, pila, m3, estado, fecha. Se conserva la medición de fecha más reciente por predio y pila, con ID como desempate. No se suman mediciones repetidas. Se incluyen pilas presentes en una sola fuente. No se convierten estéreos a m³ sólidos. No se imputan valores faltantes. El resultado SIN VOLUMEN indica que falta al menos un volumen de entrada o el m3 medido. La tolerancia inicial es 1 m³ y se puede cambiar. Los totales muestran las sumas disponibles, y el desvío solo incluye pares con volúmenes completos.
 
La biblioteca SheetJS 0.20.3 se incluye en vendor para leer XLSB desde el navegador. Fuente: https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js
