# Maduración por anamnesis

PWA para GitHub Pages. Al ingresar la fecha de nacimiento (o elegir años y meses) muestra solo las pautas madurativas cuyo percentilo 90° de edad es menor que la edad del paciente.

## Reglas
- Menores de 2 años: si se informa la edad gestacional (22 a 36 semanas) se corrige a edad post-concepcional y esa edad se usa para filtrar.
- Por cada pauta: «¿Cumplió a edad menor que el p90°?» (Sí / No) y «¿A qué edad cumplió?» (texto libre). «No» marca una bandera roja.
- «¿Perdió pautas madurativas?» se pregunta a todas las edades.
- Resultado por anamnesis (acorde / necesita mayor evaluación / retraso evidente) y observaciones, a elección del profesional.
- Exportar: copiar, compartir (si el dispositivo lo permite) o imprimir/PDF.

## Archivos
index.html, app.js, styles.css, manifest.json, sw.js, readme.md y carpeta `icons/` con: icon-192.png, icon-512.png, icon-maskable-512.png, icon-maskable-640.png, apple-touch-icon.png (las imágenes las provee el autor).

## Datos y privacidad
No solicita ni almacena datos personales; todo se procesa en el dispositivo. El service worker usa red primero y caché solo como respaldo sin conexión, por lo que publicar cambios no requiere subir la versión de la caché.

## Fuentes
1. Estudio Nacional Colaborativo. Lejarraga y col. Arch Arg Pediatr 1996;94:355-367.
2. Lejarraga H. Evaluación del desarrollo. PRONAP, SAP. 2016;2:11-50.
3. Caplin D, Cooper M. Child Development for Inpatient Medicine. Cap. 215 en Zaoutis LB, Chiang VW. Comprehensive Pediatric Hospital Medicine. Elsevier, 2007.
