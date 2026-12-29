# ACA · Asociación

| Vista de revisión | Destino en ACA | Contenido |
| --- | --- | --- |
| [Pauta](https://devdamig-dev.github.io/aca/socio/) | [Siempre es mejor ser socio](https://promo.aca.org.ar/siempre-es-mejor-ser-socio/) | 25% durante 12 meses, sin carrusel de reseñas ni instructivo de auxilio |
| [IA](https://devdamig-dev.github.io/aca/socio/ia/) | [Por qué ser socio ACA](https://www.aca.org.ar/promociones/por-que-ser-socio-aca/) | 25% por 12 meses o 50% los primeros 3 meses, con auxilio y reseñas |

[Diseño de referencia](https://www.figma.com/design/JNI4aFQ7pVd3xB5lYZPA6H/Partner?node-id=95-132) · [Asociación](https://www.aca.org.ar/aca/socios/asociacion/?id=323B3C) · [Bases del 25%](https://www.aca.org.ar/condiciones/marketing-y-medios/) · [Bases del 50%](https://www.aca.org.ar/condiciones/debito-automatico/)

Elegí uno de los tres perfiles para ver la página completa.

- En IA, el primer paso es «Elegí la promoción que más te convenga». Cada promo tiene su cuota, su botón y sus bases. El 50% requiere pago recurrente.
- En Pauta, Moto y Auto tienen valores separados. En celular se ven debajo de «Asociate hoy». En escritorio se ven debajo del descuento.

## Preparar los archivos

Editá [la plantilla común](_src/landing.html) y corré estos comandos desde la carpeta `socio`. El primero genera los HTML para GitHub Pages. El segundo arma las dos carpetas PHP para probar en un servidor.

```sh
# Regenerar index.html e ia/index.html de revisión
python3 _src/preparar.py

# Crear una entrega independiente en un directorio nuevo fuera del sitio
python3 _src/preparar.py --aca ../../entrega-aca
```

Cada carpeta tiene su `index.php` y su `config.php`. Usá PHP 8 o superior. Para probar la actualización de topes con Excel, usá el ZIP de Sistemas. Las vistas de GitHub son estáticas.

Con `pruebas` en `true`, el formulario valida sin enviar datos y GTM queda desactivado. Los botones de asociación abren el sitio del ACA. El enlace de la promoción del 50% y las bases ya están confirmados.

En producción, `pruebas` en `false` habilita GTM-N66LS8. Pauta mantiene noindex. IA conserva la URL canónica. La segunda promo requiere `alta_50_confirmada` en `true` y una URL válida y distinta a la del 25%.

## Actualizar los textos desde Sistemas

Cada valor es texto HTML con una clave estable en `data-aca`. El servidor puede escribirlo directamente con escape HTML. Para actualizarlo en el navegador, llamar después de la carga de app.js a `window.ACASocios.actualizar(valores)` con un objeto de cadenas. Se reemplazan mediante textContent todas las apariciones de cada clave, incluidas las variantes de escritorio y celular. Los datos del servidor tienen que venir formateados, con pesos, separadores o porcentajes cuando correspondan.

```js
// Los dos importes llegan como textos ya formateados por ACA.
window.ACASocios.actualizar({
  "cuota-moto": importeMoto,
  "cuota-auto": importeAuto,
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
| Cuotas de IA | `cuota-25`, `cuota-50` |
| Cuotas de Pauta | `cuota-moto`, `cuota-auto` |
| Promoción principal | `promo-descuento`, `promo-plazo` |
| Segunda promoción solo en IA | `promo-2-descuento`, `promo-2-plazo` |

Cada cuota y cada globo tienen un `id` igual a su clave. Si el script de ACA ya trabaja por ID, puede escribir después de que exista el HTML, sin depender de app.js.

```js
// Solo Pauta
document.getElementById("cuota-moto").textContent = importeMoto
document.getElementById("cuota-auto").textContent = importeAuto
// Ambas versiones
document.getElementById("globo-lubricantes").textContent = "Tope mensual $370.000"
```

En `config.php`, buscá `textos` y cargá la cuota final con el signo $ y los puntos de miles. La página agrega «desde». Los cambios hechos desde el navegador duran hasta que recargues.

Si falta el valor, en pruebas se ve `$XX.XXX`. En producción se ocultan «desde» y el importe. Los botones y las bases siguen visibles.

Para ocultar la segunda promo desde el navegador, dejá vacío `promo-2-plazo`. Los botones generales conservan el código de alta `323B3C`.

## Contacto y Salesforce

El formulario es una solicitud de contacto. El alta de socio se realiza en el sitio de ACA. En revisión, el formulario permite probar la validación sin transmitir datos. En producción, hasta configurar el receptor se ofrece el Centro de Atención Telefónica de ACA.

Para habilitar el envío en producción, definir `receptor_contacto` en `config.php` con la ruta del receptor desde la raíz del mismo dominio HTTPS, por ejemplo `/api/contacto.php`. El receptor lo provee Sistemas. El servidor debe validar los campos, el consentimiento y las protecciones contra abuso, manejar duplicados e integrar la solicitud al recorrido de Salesforce. Mantener credenciales y configuraciones privadas en el servidor.

- POST multipart/form-data con `nombre`, `apellido`, `codigo_area`, `telefono`, `email`, `privacidad=1`, `perfil`, `version` y las cinco UTM source, medium, campaign, content y term. El teléfono local se envía sin espacios ni guiones.
- Responder sin redirección, con estado 2xx y JSON `{"ok":true}` solo después de aceptar la solicitud. Cualquier otro resultado conserva los datos para reintentar.
- La capa de datos diferencia `landing` (pauta o ia) y `profile`. El evento `aca_join_cta_click` incluye `promotion` con el identificador 25 o 50 para los botones de IA y null en los accesos generales. Registra selección, clic de asociación, inicio de formulario y, ante confirmación del servidor, `aca_contact_confirmed`. El evento `aca_form_submit_preview` es de prueba. Ninguno de estos eventos acredita un alta de socio. No se envían campos personales a la capa de datos desde este código.

## Reseñas en IA

En GitHub Pages hay cinco comentarios ficticios identificados como ejemplos. La exportación excluye el archivo de muestras y conserva oculta la sección de reseñas de IA. Pauta excluye también el HTML y el script de reseñas y el endpoint PHP.

La ficha elegida es [Automóvil Club Argentino, Sede Central](https://www.google.com/maps/search/?api=1&query=Autom%C3%B3vil+Club+Argentino+Sede+Central&query_place_id=ChIJc8-0_WG1vJURlPXyIQVjZdw), Av. del Libertador 1850, CABA. El identificador es `ChIJc8-0_WG1vJURlPXyIQVjZdw`. El carrusel corresponde exclusivamente a esa ficha.

1. Servir la carpeta de la landing por HTTPS. Mantener [api/google-reviews.php](api/google-reviews.php) en la ruta relativa indicada y en el mismo origen que la página. Se necesita PHP 8 con cURL y salida HTTPS a `places.googleapis.com`.
2. En el proyecto de Google Cloud de ACA, habilitar Places API (New) con facturación, crear una clave exclusiva para el servidor y restringirla a esa API y a las IP públicas de salida de ACA. Configurar cuotas y alertas de gasto en Google Cloud y limitar la frecuencia de solicitudes al endpoint en el servidor o WAF. Las alertas por sí solas no limitan el gasto.
3. Configurar `ACA_GOOGLE_PLACES_API_KEY` como variable de entorno del proceso PHP que sirve la web. Comprobar que `getenv` pueda leerla después de recargar el servicio. Mantener el valor fuera del repositorio, los archivos públicos, el HTML y el JavaScript.
4. Excluir esta ruta de la caché del servidor y del CDN. Mantener la atribución a Google Maps y a los autores. Verificar que los términos de uso y la política de privacidad públicos incluyan las referencias a Google requeridas para la publicación.
5. Para mostrar reseñas reales, activar `mostrar_resenas` en el archivo `config.php` de IA después de configurar la clave y cURL.

Cuando el visitante elige un perfil y llega a la sección, la página solicita las reseñas una sola vez por carga. Cambiar de perfil o mover las flechas no repite la consulta. La solicitud a Place Details (New) con el campo `reviews` puede generar cargos de la categoría Enterprise + Atmosphere. Google devuelve hasta cinco reseñas por relevancia. Se conserva el texto original, la puntuación, el autor y el enlace de cada reseña, sin persistir el contenido. El botón usa `googleMapsLinks.reviewsUri` cuando está disponible.

**Prueba de activación en el servidor de ACA**

- Abrir la landing, elegir un perfil y llegar a las reseñas. Verificar en Red una única solicitud GET a `api/google-reviews.php` con estado 200 y el identificador de la sede central. Confirmar que el navegador nunca recibe la clave. Comparar los autores y los enlaces con Google Maps.
- Sin clave o sin cURL se devuelve 503. Si falla la consulta a Google se devuelve 502. Si no hay resultados, se recibe una lista vacía. Si la sección está habilitada pero falla la consulta, se mantiene el enlace directo y se ocultan las tarjetas. Sin clave, cURL o habilitación, se omite la sección completa de la vista.
- Si una prueba falla, revisar las restricciones de IP, la cuota, la facturación y la disponibilidad de la variable para PHP. Evitar registrar la clave o el contenido de las reseñas.

[Place Details](https://developers.google.com/maps/documentation/places/web-service/place-details) · [Costos y cuotas](https://developers.google.com/maps/documentation/places/web-service/usage-and-billing) · [Seguridad de las claves](https://developers.google.com/maps/api-security-best-practices) · [Políticas de uso y atribución](https://developers.google.com/maps/documentation/places/web-service/policies)

## Verificación antes de publicar

- Revisar los tres perfiles con teclado, celular y escritorio. Probar el cambio de perfil y los carruseles. Confirmar las bases junto a las cuotas y en el pie.
- Verificar cuotas, topes y promociones con la fuente comercial de ACA. Revisar en ambos tamaños los seis globos y el orden de los descuentos.
- Validar con el receptor de prueba de ACA una solicitud aceptada y una rechazada. Comprobar la llegada a Salesforce y el consentimiento. Verificar el contenedor en Tag Assistant y descartar conversiones duplicadas.
- Confirmar que las rutas de publicación sirvan correctamente sus recursos, que ninguna solicite los ejemplos y que Pauta tampoco consulte la API de reseñas.

Las fuentes locales Avenir Medium y Black tienen respaldo en Nunito Sans, incluida bajo OFL. Los íconos de Phosphor conservan la licencia MIT.
