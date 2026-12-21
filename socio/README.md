# ACA · Seguí haciendo planes

[Vista de revisión](https://devdamig-dev.github.io/aca/socio/) · [Partner V2 en Figma](https://www.figma.com/design/JNI4aFQ7pVd3xB5lYZPA6H/Partner?node-id=80-125) · [Pie de página en Figma](https://www.figma.com/design/N2eZT5iGUuHIAFf8yBlPFQ/aca-seguros?node-id=2345-1105)

Para probar la landing, ejecutar `php -S 127.0.0.1:8000` en la raíz del repositorio y abrir [la página local](http://127.0.0.1:8000/socio/).

## Vista de revisión y entrega

- Solo la [vista de GitHub Pages](https://devdamig-dev.github.io/aca/socio/) carga cinco comentarios ficticios de `js/reviews-preview.js`. Cada tarjeta lleva la etiqueta «Ejemplo». El botón abre la ficha de la Sede Central. La vista de revisión no llama a Places.
- En el ZIP de ACA, excluir `js/reviews-preview.js` y conservar el atributo `hidden` de la sección `#reviews`. Al servir el sitio fuera de la vista de revisión, el bloque queda oculto, sin espacio en blanco ni solicitudes a la API. Se puede conservar el endpoint PHP para una futura activación.
- Para verificar la entrega, elegir los tres perfiles y revisar la pestaña Red hasta llegar al pie. No debe haber solicitudes a `reviews-preview.js` ni a `api/google-reviews.php`.

## Reseñas de Google para Sistemas de ACA

La ficha elegida es [Automóvil Club Argentino, Sede Central](https://www.google.com/maps/search/?api=1&query=Autom%C3%B3vil+Club+Argentino+Sede+Central&query_place_id=ChIJc8-0_WG1vJURlPXyIQVjZdw), Av. del Libertador 1850, CABA. El identificador es `ChIJc8-0_WG1vJURlPXyIQVjZdw`. El carrusel corresponde exclusivamente a esa ficha.

1. Servir la carpeta de la landing por HTTPS. Mantener [api/google-reviews.php](api/google-reviews.php) en la ruta relativa indicada y en el mismo origen que la página. Se necesita PHP 8 con cURL y salida HTTPS a `places.googleapis.com`.
2. En el proyecto de Google Cloud de ACA, habilitar Places API (New) con facturación, crear una clave exclusiva para el servidor y restringirla a esa API y a las IP públicas de salida de ACA. Configurar cuotas y alertas de gasto en Google Cloud y limitar la frecuencia de solicitudes al endpoint en el servidor o WAF. Las alertas por sí solas no limitan el gasto.
3. Configurar `ACA_GOOGLE_PLACES_API_KEY` como variable de entorno del proceso PHP que sirve la web. Comprobar que `getenv` pueda leerla después de recargar el servicio. Mantener el valor fuera del repositorio, los archivos públicos, el HTML y el JavaScript.
4. Excluir esta ruta de la caché del servidor y del CDN. Mantener la atribución a Google Maps y a los autores. Verificar que los términos de uso y la política de privacidad públicos incluyan las referencias a Google requeridas para la publicación.
5. Solo cuando ACA decida mostrar las reseñas reales, quitar `hidden` del elemento `<section id="reviews">` en la página. Conservar los atributos de visibilidad de sus elementos internos.

Cuando el visitante elige un perfil y llega a la sección, la página solicita las reseñas una sola vez por carga. Cambiar de perfil o mover las flechas no repite la consulta. La solicitud a Place Details (New) con el campo `reviews` puede generar cargos de la categoría Enterprise + Atmosphere. Google devuelve hasta cinco reseñas por relevancia. Se conserva el texto original, la puntuación, el autor y el enlace de cada reseña, sin persistir el contenido. El botón usa `googleMapsLinks.reviewsUri` cuando está disponible.

**Prueba de activación en el servidor de ACA**

- Abrir la landing, elegir un perfil y llegar a las reseñas. Verificar en Red una única solicitud GET a `api/google-reviews.php` con estado 200 y el identificador de la sede central. Confirmar que el navegador nunca recibe la clave. Comparar los autores y los enlaces con Google Maps.
- Sin clave o sin cURL se devuelve 503. Si falla la consulta a Google se devuelve 502. Si no hay resultados, se recibe una lista vacía. En todos estos casos se mantiene el enlace directo a las reseñas y se ocultan las tarjetas y flechas.
- Si una prueba falla, revisar las restricciones de IP, la cuota, la facturación y la disponibilidad de la variable para PHP. Evitar registrar la clave o el contenido de las reseñas.

[Place Details](https://developers.google.com/maps/documentation/places/web-service/place-details) · [Costos y cuotas](https://developers.google.com/maps/documentation/places/web-service/usage-and-billing) · [Seguridad de las claves](https://developers.google.com/maps/api-security-best-practices) · [Políticas de uso y atribución](https://developers.google.com/maps/documentation/places/web-service/policies)

## Recorridos

- Los dos botones del encabezado llevan al selector hasta que se elige un perfil. La selección habilita el contenido y el pie de página.
- Autonomía, respaldo y aventuras tienen sus propios textos, destacados, foto de asociación, imágenes de beneficios y fondo institucional. Se puede cambiar de perfil sin recargar. Los datos y las UTM se conservan.
- La versión móvil toma como referencia el marco de Autonomía para los tres perfiles. Apila las opciones, cambia el orden de la promoción y de los beneficios, permite deslizar las tarjetas o tocar los indicadores y presenta las alianzas como desplegables.
- Las animaciones de portada y de entrada, las transiciones y el desplazamiento suave respetan la preferencia de movimiento reducido del dispositivo.
- El carrusel de Google muestra hasta tres reseñas completas desde 1024 px, dos entre 761 y 1023 px y una hasta 760 px. Las flechas solo aparecen cuando hay más tarjetas y avanzan o retroceden una por vez.
- Los textos de descuentos y topes se renderizan en HTML. Se ampliaron las etiquetas para mostrar los importes completos.

## Recursos

- `index.html`, `css/styles.css` y `js/app.js` contienen la página. Los datos de los perfiles están en `PROFILE_DATA`. Incluir `assets/v2/` y la imagen móvil de Servicios del auto `assets/benefit-autonomia-auto.png`.
- Las bajadas usan Avenir Medium (500) o Avenir Next Medium instaladas en el dispositivo. Cuando no están disponibles se carga Nunito Sans Medium (500) desde `assets/v2/fonts/` con licencia OFL. Los íconos de Phosphor incluyen la licencia MIT.
- La vista de revisión conserva `noindex,nofollow`. Los eventos `aca_profile_selected`, `aca_join_cta_click`, `aca_form_start` y `aca_form_submit_preview` quedan en `dataLayer`. El último solo registra la validación local.

## Pruebas de regresión

1. Verificar el bloqueo inicial, la navegación con teclado y la selección de los tres perfiles. Cambiar de perfil y comprobar el título, las imágenes, el campo oculto y la persistencia de las UTM.
2. Revisar los descuentos sin cortes, el desplazamiento de tarjetas, las flechas de reseñas en ambos sentidos, la última tarjeta completa, el texto expandible y las preguntas frecuentes.
3. Alternar escritorio y móvil con un perfil elegido. Las tres alianzas deben mostrarse en escritorio y SportClub debe abrirse inicialmente en móvil.
4. Probar valores vacíos, teléfono inválido y datos de prueba válidos. Confirmar que el formulario no transmite los datos ni dispara una conversión de alta real.
5. Comprobar en los tres perfiles que «Bases y Condiciones» abre el [reglamento de Marketing y Medios](https://www.aca.org.ar/condiciones/marketing-y-medios/) en otra pestaña y conserva el recorrido elegido.

## Antes de publicar en ACA

- Completar los importes de moto y auto. Validar promoción, topes, cobertura, respuestas de preguntas frecuentes y condiciones con ACA.
- Mantener ocultas las reseñas hasta que ACA solicite su activación.
- Integrar el destino real del formulario y validar altas. Incorporar el contenedor GTM aprobado y medir la conversión tras la confirmación del servidor.
