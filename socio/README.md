# ACA · Seguí haciendo planes

[Vista de revisión](https://devdamig-dev.github.io/aca/socio/) · [Partner V2 en Figma](https://www.figma.com/design/JNI4aFQ7pVd3xB5lYZPA6H/Partner?node-id=80-125)

La landing es estática y se sirve desde `/socio/`. Para probarla localmente, ejecutar `python -m http.server 8000` en la raíz del repositorio y abrir `http://localhost:8000/socio/`. La raíz también contiene la carpeta compartida de fuentes.

## Recorridos

- Los dos botones del encabezado llevan al selector hasta que se elige un perfil. La selección habilita el contenido y el pie de página.
- Autonomía, respaldo y aventuras tienen sus propios textos, destacados, foto de asociación, imágenes de beneficios y fondo institucional. Se puede cambiar de perfil sin recargar. Los datos y las UTM se conservan.
- La versión móvil apila las opciones, cambia el orden de la promoción, permite deslizar las tarjetas y presenta las alianzas como desplegables. Conserva un carrusel de videos y uno de reseñas para evitar repetir las mismas reseñas de la maqueta móvil.
- Los textos de descuentos y topes se renderizan en HTML. Se ampliaron las etiquetas para mostrar los importes completos.

## Recursos

- `index.html`, `css/styles.css` y `js/app.js` contienen la página. Los datos de los perfiles están en `PROFILE_DATA`. Los recursos de esta versión están en `assets/v2/` y se reutilizan los tres pósteres de `assets/`.
- Si Avenir o Avenir Next no están disponibles en el dispositivo, se usa Nunito Sans local con licencia OFL. Las bajadas de los perfiles usan Futura del repositorio. Los íconos de Phosphor incluyen la licencia MIT.
- La vista de revisión conserva `noindex,nofollow`. Los eventos `aca_profile_selected`, `aca_join_cta_click`, `aca_form_start` y `aca_form_submit_preview` quedan en `dataLayer`. El último solo registra la validación local.

## Pruebas de regresión

1. Verificar el bloqueo inicial, la navegación con teclado y la selección de los tres perfiles. Cambiar de perfil y comprobar el título, las imágenes, el campo oculto y la persistencia de las UTM.
2. Revisar los descuentos sin cortes, el desplazamiento de tarjetas, los controles de los dos carruseles, la apertura y el cierre del diálogo, el texto expandible y las preguntas frecuentes.
3. Alternar escritorio y móvil con un perfil elegido. Las tres alianzas deben mostrarse en escritorio y SportClub debe abrirse inicialmente en móvil.
4. Probar valores vacíos, teléfono inválido y datos de prueba válidos. Confirmar que el formulario no transmite los datos ni dispara una conversión de alta real.

## Antes de publicar en ACA

- Completar los importes de moto y auto. Validar promoción, topes, cobertura, respuestas de preguntas frecuentes y condiciones con ACA.
- Recibir los videos y las reseñas autorizadas. Los pósteres, textos de muestra y avisos de vista previa no representan reproducción ni consultas a Google.
- Incorporar los enlaces definitivos de reseñas y bases de la campaña.
- Integrar el destino real del formulario y validar altas. Incorporar el contenedor GTM aprobado y medir la conversión tras la confirmación del servidor.
