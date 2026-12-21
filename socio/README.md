# ACA · Seguí haciendo planes

[Vista de revisión](https://devdamig-dev.github.io/aca/socio/) · [Partner V2 en Figma](https://www.figma.com/design/JNI4aFQ7pVd3xB5lYZPA6H/Partner?node-id=80-125) · [Pie de página en Figma](https://www.figma.com/design/N2eZT5iGUuHIAFf8yBlPFQ/aca-seguros?node-id=2345-1105)

Para probar la landing y el servicio de reseñas, ejecutar `php -S 127.0.0.1:8000` en la raíz del repositorio y abrir [la página local](http://127.0.0.1:8000/socio/). En GitHub Pages la página funciona en modo estático y el botón abre la ficha en Google Maps.

## Reseñas de Google para Sistemas de ACA

La ficha elegida es [Automóvil Club Argentino, Sede Central](https://www.google.com/maps/search/?api=1&query=Autom%C3%B3vil+Club+Argentino+Sede+Central&query_place_id=ChIJc8-0_WG1vJURlPXyIQVjZdw), Av. del Libertador 1850, CABA. El identificador es `ChIJc8-0_WG1vJURlPXyIQVjZdw`. El carrusel corresponde exclusivamente a esa ficha.

1. Servir la carpeta de la landing por HTTPS. Mantener [api/google-reviews.php](api/google-reviews.php) en la ruta relativa indicada y en el mismo origen que la página. Se necesita PHP 8 con cURL y salida HTTPS a `places.googleapis.com`.
2. En el proyecto de Google Cloud de ACA, habilitar Places API (New) con facturación, crear una clave exclusiva para el servidor y restringirla a esa API y a las IP públicas de salida de ACA. Configurar cuotas y alertas de gasto en Google Cloud y limitar la frecuencia de solicitudes al endpoint en el servidor o WAF. Las alertas por sí solas no limitan el gasto.
3. Configurar `ACA_GOOGLE_PLACES_API_KEY` como variable de entorno del proceso PHP que sirve la web. Comprobar que `getenv` pueda leerla después de recargar el servicio. Mantener el valor fuera del repositorio, los archivos públicos, el HTML y el JavaScript.
4. Excluir esta ruta de la caché del servidor y del CDN. Mantener la atribución a Google Maps y a los autores. Verificar que los términos de uso y la política de privacidad públicos incluyan las referencias a Google requeridas para la publicación.

Cuando el visitante elige un perfil y llega a la sección, la página solicita las reseñas una sola vez por carga. Cambiar de perfil o mover las flechas no repite la consulta. La solicitud a Place Details (New) con el campo `reviews` puede generar cargos de la categoría Enterprise + Atmosphere. Google devuelve hasta cinco reseñas por relevancia. Se conserva el texto original, la puntuación, el autor y el enlace de cada reseña, sin persistir el contenido. El botón usa `googleMapsLinks.reviewsUri` cuando está disponible.

**Prueba de activación en el servidor de ACA**

- Abrir la landing, elegir un perfil y llegar a las reseñas. Verificar en Red una única solicitud GET a `api/google-reviews.php` con estado 200 y el identificador de la sede central. Confirmar que el navegador nunca recibe la clave. Comparar los autores y los enlaces con Google Maps.
- Sin clave o sin cURL se devuelve 503. Si falla la consulta a Google se devuelve 502. Si no hay resultados, se recibe una lista vacía. En todos estos casos se mantiene el enlace directo a las reseñas y se ocultan las tarjetas y flechas.
- Si una prueba falla, revisar las restricciones de IP, la cuota, la facturación y la disponibilidad de la variable para PHP. Evitar registrar la clave o el contenido de las reseñas.

[Place Details](https://developers.google.com/maps/documentation/places/web-service/place-details) · [Costos y cuotas](https://developers.google.com/maps/documentation/places/web-service/usage-and-billing) · [Seguridad de las claves](https://developers.google.com/maps/api-security-best-practices) · [Políticas de uso y atribución](https://developers.google.com/maps/documentation/places/web-service/policies)

## Recorridos

- Los dos botones del encabezado llevan al selector hasta que se elige un perfil. La selección habilita el contenido y el pie de página.
- Autonomía, respaldo y aventuras tienen sus propios textos, destacados, foto de asociación, imágenes de beneficios y fondo institucional. Se puede cambiar de perfil sin recargar. Los datos y las UTM se conservan.
- La versión móvil apila las opciones, cambia el orden de la promoción, permite deslizar las tarjetas y presenta las alianzas como desplegables.
- El carrusel de Google muestra hasta tres reseñas completas desde 1024 px, dos entre 761 y 1023 px y una hasta 760 px. Las flechas solo aparecen cuando hay más tarjetas y avanzan o retroceden una por vez.
- Los textos de descuentos y topes se renderizan en HTML. Se ampliaron las etiquetas para mostrar los importes completos.

## Recursos

- `index.html`, `css/styles.css` y `js/app.js` contienen la página. Los datos de los perfiles están en `PROFILE_DATA`. Los recursos de esta versión están en `assets/v2/`.
- Las bajadas usan Avenir Medium (500) o Avenir Next Medium instaladas en el dispositivo. Cuando no están disponibles se carga Nunito Sans Medium (500) desde `assets/v2/fonts/` con licencia OFL. Los íconos de Phosphor incluyen la licencia MIT.
- La vista de revisión conserva `noindex,nofollow`. Los eventos `aca_profile_selected`, `aca_join_cta_click`, `aca_form_start` y `aca_form_submit_preview` quedan en `dataLayer`. El último solo registra la validación local.

## Pruebas de regresión

1. Verificar el bloqueo inicial, la navegación con teclado y la selección de los tres perfiles. Cambiar de perfil y comprobar el título, las imágenes, el campo oculto y la persistencia de las UTM.
2. Revisar los descuentos sin cortes, el desplazamiento de tarjetas, las flechas de reseñas en ambos sentidos, la última tarjeta completa, el texto expandible y las preguntas frecuentes.
3. Alternar escritorio y móvil con un perfil elegido. Las tres alianzas deben mostrarse en escritorio y SportClub debe abrirse inicialmente en móvil.
4. Probar valores vacíos, teléfono inválido y datos de prueba válidos. Confirmar que el formulario no transmite los datos ni dispara una conversión de alta real.

## Antes de publicar en ACA

- Completar los importes de moto y auto. Validar promoción, topes, cobertura, respuestas de preguntas frecuentes y condiciones con ACA.
- Activar y verificar las reseñas en el servidor de ACA según los pasos anteriores.
- Incorporar el enlace definitivo a las bases de la campaña.
- Integrar el destino real del formulario y validar altas. Incorporar el contenedor GTM aprobado y medir la conversión tras la confirmación del servidor.
