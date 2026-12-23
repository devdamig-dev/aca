# ACA · Asociación

| Vista de revisión | Destino en ACA | Contenido |
| --- | --- | --- |
| [Pauta](https://devdamig-dev.github.io/aca/socio/) | [Siempre es mejor ser socio](https://promo.aca.org.ar/siempre-es-mejor-ser-socio/) | 25% durante 12 meses, sin carrusel de reseñas ni instructivo de auxilio |
| [IA](https://devdamig-dev.github.io/aca/socio/ia/) | [Por qué ser socio ACA](https://www.aca.org.ar/promociones/por-que-ser-socio-aca/) | Versión extendida con auxilio, reseñas y espacio para la segunda promoción |

[Diseño de referencia](https://www.figma.com/design/JNI4aFQ7pVd3xB5lYZPA6H/Partner?node-id=95-132) · [Asociación](https://www.aca.org.ar/aca/socios/asociacion/?id=323B3C) · [Bases y condiciones](https://www.aca.org.ar/condiciones/marketing-y-medios/)

«Quiero asociarme» y «Asociate hoy» abren el alta del ACA. «Quiero saber más» lleva al selector. La elección habilita el resto de la página. Cambiar el perfil mantiene los valores de las promociones, los datos escritos y las UTM. Las cinco preguntas frecuentes conservan la redacción específica de la campaña.

## Preparar los archivos

La plantilla común es [landing.html](_src/landing.html). Los marcadores IA delimitan el contenido exclusivo de la versión completa. Los marcadores ACA delimitan el código exclusivo de entrega. Editar ahí los textos compartidos y regenerar las vistas con Python 3 antes de subir los cambios. CSS y JS son comunes. Las páginas generadas se sirven sin Python.

Desde la carpeta `socio`, ejecutar estos comandos según el destino.

```sh
# Regenerar index.html e ia/index.html de revisión
python3 _src/preparar.py

# Crear una entrega independiente en un directorio nuevo fuera del sitio
python3 _src/preparar.py --aca ../../entrega-aca
```

Cada directorio de entrega incluye sus propios recursos. El de Pauta va en el dominio promo y el de IA dentro de promociones en el dominio www. Usar el contenido de cada carpeta en la ruta indicada en la tabla. Los HTML de revisión comparten recursos e impiden indexación. Solo los archivos de entrega tienen el contenedor GTM-N66LS8. El script está junto al inicio de head y el iframe noscript abre body. Se conserva noindex en Pauta y la página IA lleva su URL canónica sin esa restricción.

## Actualizar los textos desde Sistemas

Cada valor es texto HTML con una clave estable en `data-aca`. El servidor puede escribirlo directamente con escape HTML. Para actualizarlo en el navegador, llamar después de la carga de app.js a `window.ACASocios.actualizar(valores)` con un objeto de cadenas. Se reemplazan mediante textContent todas las apariciones de cada clave, incluidas las variantes de escritorio y celular. Los datos del servidor tienen que venir formateados, con pesos, separadores o porcentajes cuando correspondan.

```js
// Ejemplo con los textos iniciales del diseño
window.ACASocios.actualizar({
  "globo-combustible": "Hasta $18.000 por mes",
  "globo-lubricantes": "Tope mensual $370.000",
  "descuento-combustible": "5%"
})
```

| Datos | Claves |
| --- | --- |
| Globos completos | `globo-combustible`, `globo-supermercados`, `globo-hoteles`, `globo-pic`, `globo-salidas`, `globo-lubricantes` |
| Porcentajes | `descuento-` seguido de combustible, supermercados, hoteles, pic o lubricantes |
| Alianzas | `descuento-` seguido de sportclub-aca, sportclub, mykeego, hertz, avis, etia-estaciones, etia-cargador, etia-instalacion o etia-red |
| Cuotas desde | `cuota-moto`, `cuota-auto` |
| Promoción principal | `promo-descuento`, `promo-plazo` |
| Segunda promoción solo en IA | `promo-2-descuento`, `promo-2-plazo` |

Cada cuota vacía muestra un acceso a la calculadora del alta. Al cargar el importe aparece «Desde» con ese valor. La segunda oferta se muestra cuando están completos ambos textos. Antes de activarla, confirmar vigencia, bases y código de asociación. Las claves de texto no cambian el destino de los enlaces. Se puede retirar la segunda oferta o una cuota pasando una cadena vacía. Los cambios en el navegador duran hasta recargar. Para mantenerlos, la fuente de ACA debe proveerlos en cada carga.

## Contacto y Salesforce

El formulario es una solicitud de contacto. El alta de socio se realiza en el sitio de ACA. En revisión, el formulario permite probar la validación sin transmitir datos. En la entrega, hasta configurar el receptor se ofrece el Centro de Atención Telefónica de ACA.

Para habilitar el envío, definir en el formulario `#join-form` del HTML de entrega el atributo `action` con la ruta del receptor HTTPS en el mismo origen. El servidor debe validar los campos, el consentimiento y las protecciones contra abuso, manejar duplicados e integrar la solicitud al recorrido de Salesforce. Mantener credenciales y configuraciones privadas en el servidor.

- POST multipart/form-data con `nombre`, `apellido`, `codigo_area`, `telefono`, `email`, `privacidad=1`, `perfil`, `version` y las cinco UTM source, medium, campaign, content y term. El teléfono local se envía sin espacios ni guiones.
- Responder sin redirección, con estado 2xx y JSON `{"ok":true}` solo después de aceptar la solicitud. Cualquier otro resultado conserva los datos para reintentar.
- La capa de datos diferencia `landing` (pauta o ia) y `profile`. Registra selección, clic de asociación, inicio de formulario y, ante confirmación del servidor, `aca_contact_confirmed`. El evento `aca_form_submit_preview` es de prueba. Ninguno de estos eventos acredita un alta de socio. No se envían campos personales a la capa de datos desde este código.

## Reseñas en IA

En GitHub Pages hay cinco comentarios ficticios identificados como ejemplos. La exportación excluye el archivo de muestras y conserva oculta la sección de reseñas de IA. Pauta excluye también el HTML y el script de reseñas y el endpoint PHP.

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

## Verificación antes de publicar

- Revisar los tres perfiles con teclado, celular y escritorio. Probar el cambio de perfil y los carruseles. Confirmar las bases junto a las cuotas y en el pie.
- Verificar cuotas, topes y promociones con la fuente comercial de ACA. Revisar en ambos tamaños los seis globos y el orden de los descuentos.
- Validar con el receptor de prueba de ACA una solicitud aceptada y una rechazada. Comprobar la llegada a Salesforce y el consentimiento. Verificar el contenedor en Tag Assistant y descartar conversiones duplicadas.
- Confirmar que las rutas de publicación sirvan correctamente sus recursos, que ninguna solicite los ejemplos y que Pauta tampoco consulte la API de reseñas.

Las fuentes locales Avenir Medium y Black tienen respaldo en Nunito Sans, incluida bajo OFL. Los íconos de Phosphor conservan la licencia MIT.
