# ACA — Landing «Seguí haciendo planes»

Preview implementado en el repositorio `devdamig-dev/aca`, dentro de `/socio/`. La landing existente en la raíz del repositorio no se modifica.

## Flujo

- Hero institucional y selector obligatorio de tres perfiles.
- El resto del contenido y el footer permanecen ocultos hasta que el visitante elige un perfil.
- La selección actualiza el primer bloque de contenidos, la imagen de asociación, las fotografías de beneficios y el fondo institucional.
- Los tres recorridos comparten una misma estructura responsive.

## Alcance implementado

- Hero y selector de perfiles.
- Contenido dinámico para autonomía, respaldo y aventuras.
- CTA de asociación y pasos para iniciar el alta.
- Banner emocional, beneficios y alianzas.
- Testimonios, paso a paso del auxilio, trayectoria, FAQ, formulario y footer.
- Adaptación mobile first: tarjetas horizontales deslizables, acordeones y secciones apiladas.
- Captura de UTMs y eventos en `dataLayer` si GTM se incorpora más adelante.

## Pendientes antes de producción

1. Conectar el formulario a un endpoint real de ACA. En esta preview valida los campos, pero no envía ni persiste leads.
2. Vincular los tres videos reales de testimonios. El prototipo muestra sus posters y avisa que faltan los archivos/enlaces definitivos.
3. Reconciliar el texto «Kilometraje ilimitado» que figura en el Figma con la condición comercial informada por ACA: kilómetros incluidos y luego $2.200 por km.
4. El Figma Partner V2 no incluye la calculadora interactiva solicitada en el brief anterior. Esta réplica respeta el diseño entregado; confirmar si la calculadora debe reincorporarse antes de producción.
5. Validar la afirmación «tu cuota ya está cubierta» y los topes/condiciones de beneficios.
6. Reemplazar los enlaces legales de prueba por las URLs oficiales de ACA.
7. Revisar precios «desde» de las categorías de socio, que aparecen sin importe en el diseño.
8. Agregar el contenedor GTM definitivo y validar eventos/conversiones reales.

## Archivos

- `index.html`: estructura y contenido.
- `css/styles.css`: estilos responsive y tipografías locales existentes en el repositorio.
- `js/app.js`: selección de perfil, personalización, FAQ, CTA y validación de formulario.
- `assets/`: imágenes exportadas del diseño de Figma.

## Estado

IMPLEMENTADO: estructura HTML/CSS/JS y flujo de selección.
PENDIENTE: validación visual en navegadores reales, conexión del formulario, videos, calculadora y tracking de producción.
