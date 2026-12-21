const PROFILE_DATA = {
  autonomia: {
    label: "Moverte con autonomía",
    title: "Todo lo que necesitás para moverte, acá.",
    description: "Ser Socio ACA es tener más autonomía para organizar tus planes, más beneficios para disfrutarlos y la tranquilidad de saber que contás con nosotros.",
    cards: [
      { icon: "shield-check", title: "Asistencia cuando la necesitás", copy: "Auxilio Mecánico 24/7 con asistencia geolocalizada en todo el país, para que te muevas con confianza." },
      { icon: "device-mobile-camera", title: "Tu club, acá: en tu celular.", copy: "Accedé a tu credencial digital, consultá tus beneficios y encontrá los servicios de ACA estés donde estés." },
      { icon: "seal-percent", title: "Beneficios que te siguen el ritmo", copy: "Ahorrá en Combustibles, Lubricantes y Tiendas de nuestra Red de Estaciones y aprovechá más tus recorridos cotidianos." }
    ],
    photoAlt: "Una pareja recorre la ruta junto al lago."
  },
  respaldo: {
    label: "Contar con respaldo y seguridad",
    title: "Más tranquilidad para toda la familia.",
    description: "Desde los recorridos cotidianos hasta las vacaciones, ser Socio ACA es disfrutar más momentos juntos, con la confianza de saber que estamos acá.",
    cards: [
      { icon: "truck-trailer", title: "Auxilio Mecánico 24/7", copy: "Asistencia y remolque ante imprevistos en todo el país." },
      { icon: "map-pin-area", title: "Siempre hay un ACA cerca", copy: "Nuestra Red Hotelera y Red de Estaciones te permiten contar con servicios a lo largo y ancho del país." },
      { icon: "shield-check", title: "El respaldo va con vos", copy: "Sea en tu auto o en otro vehículo, como Socio ACA contás con cobertura donde vos estés." }
    ],
    photoAlt: "Una familia viaja en auto por la montaña."
  },
  aventuras: {
    label: "Disfrutar de nuevas aventuras",
    title: "Más aventuras. Menos preocupaciones.",
    description: "Improvisá una escapada, descubrí nuevos destinos y compartí más experiencias con amigos. Ser Socio ACA es tener más libertad para animarte a más.",
    cards: [
      { icon: "bed", title: "Un nuevo destino te espera", copy: "Hoteles, hosterías y centros recreativos de nuestra Red Hotelera para tus próximas escapadas." },
      { icon: "coffee", title: "El camino también se disfruta", copy: "Hacé una pausa y recargá energías en nuestra Red de Estaciones y sus espacios gastronómicos." },
      { icon: "compass", title: "Más motivos para salir", copy: "Aprovechá beneficios en turismo, movilidad y entretenimiento para compartir con amigos." }
    ],
    photoAlt: "Un grupo de amigos viaja con su perro cerca del lago."
  }
};
let selectedProfile = null;
let formStarted = false;
let toastTimer = null;

function trackEvent(name, payload) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(Object.assign({ event: name }, payload || {}));
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(function () {
    toast.classList.remove("is-visible");
  }, 3200);
}

function renderProfile(profileId) {
  const profile = PROFILE_DATA[profileId];
  if (!profile) return;
  selectedProfile = profileId;

  document.querySelectorAll(".profile-option").forEach(function (button) {
    const isActive = button.dataset.profile === profileId;
    button.classList.toggle("is-selected", isActive);
    button.setAttribute("aria-pressed", isActive ? "true" : "false");
  });

  document.body.dataset.profile = profileId;
  document.getElementById("profile-title").textContent = profile.title;
  document.getElementById("profile-description").textContent = profile.description;
  const track = document.getElementById("feature-track");
  const template = document.getElementById("feature-template");
  track.replaceChildren(...profile.cards.map(card => {
    const feature = template.content.firstElementChild.cloneNode(true);
    feature.querySelector("h3").textContent = card.title;
    feature.querySelector("p").textContent = card.copy;
    setIcon(feature.querySelector(".feature-card__icon"), card.icon);
    return feature;
  }));

  const photo = document.getElementById("plan-image");
  photo.src = "./assets/v2/cta-" + profileId + ".webp";
  photo.alt = profile.photoAlt;
  document.querySelectorAll("[data-benefit-img]").forEach(img => {
    const key = img.dataset.benefitImg;
    img.src = "./assets/v2/" + (key === "boxes" ? key : profileId + "-" + key) + ".webp";
  });
  document.querySelector('[data-benefit-img="salidas"] ~ .benefit-card__content p').textContent =
    profileId === "autonomia" ? "Disfrutá beneficios en gastronomía, entretenimiento y actividades para compartir." :
      "Gastronomía, entretenimiento y actividades para compartir.";
  document.getElementById("history").style.setProperty("--history-image",
    'url("' + new URL("./assets/v2/history-" + profileId + ".webp", document.baseURI).href + '")');
  document.getElementById("form-profile").value = profileId;
  document.getElementById("form-status").textContent = "";
  document.getElementById("protected-content").hidden = false;
  document.getElementById("footer").hidden = false;
  document.getElementById("selector-status").textContent = "Seleccionaste: " + profile.label;

  track.scrollLeft = 0;
  document.getElementById("benefit-grid").scrollLeft = 0;
  document.getElementById("review-list").scrollLeft = 0;
  updateBenefitText();
  trackEvent("aca_profile_selected", { profile: profileId, profile_label: profile.label });
}

function setIcon(element, icon) {
  const url = new URL("./assets/v2/icons/" + icon + ".svg", document.baseURI);
  element.style.setProperty("--icon", 'url("' + url.href + '")');
}
document.querySelectorAll("[data-icon]").forEach(el => setIcon(el, el.dataset.icon));

const small = window.matchMedia("(max-width: 760px)");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const behavior = () => reduceMotion.matches ? "instant" : "smooth";
const alliances = Array.from(document.querySelectorAll(".alliance-card"));

function updateBenefitText() {
  document.getElementById("benefit-verb").textContent =
    selectedProfile === "autonomia" || small.matches ? "podés" : "podrías";
  if (selectedProfile === "autonomia") {
    const copy = document.querySelector(".feature-card:last-child p");
    copy.textContent = small.matches ? "Ahorrá en Combustibles, Lubricantes y Tiendas de nuestra Red de Estaciones." :
      PROFILE_DATA.autonomia.cards[2].copy;
  }
}
function updateLayout() {
  alliances.forEach((item, index) => {
    item.open = !small.matches || index === 0;
    item.querySelector("summary").tabIndex = small.matches ? 0 : -1;
  });
  updateBenefitText();
}
alliances.forEach(item => {
  item.querySelector("summary").addEventListener("click", event => {
    if (!small.matches) event.preventDefault();
  });
});
updateLayout();
small.addEventListener("change", updateLayout);

function navigateTo(id, focusId) {
  if (focusId) document.getElementById(focusId).focus({preventScroll:true});
  document.getElementById(id).scrollIntoView({behavior:behavior(), block:"start"});
}

document.querySelectorAll(".profile-option").forEach(button => {
  button.addEventListener("click", () => {
    renderProfile(button.dataset.profile);
    navigateTo("profile-intro", "profile-title");
  });
});

function goToJoin() {
  if (!selectedProfile) {
    navigateTo("selector", "selector-title");
    showToast("Elegí una forma de moverte para continuar.");
    return;
  }
  navigateTo("contact", "contact");
  trackEvent("aca_join_cta_click", {profile:selectedProfile});
}
document.querySelectorAll('[data-action="join"]').forEach(button => button.addEventListener("click", goToJoin));
document.querySelector('[data-action="learn"]').addEventListener("click", () => {
  if (selectedProfile) navigateTo("profile-intro","profile-title");
  else navigateTo("selector","selector-title");
});
document.querySelectorAll("[data-pending]").forEach(button => {
  button.addEventListener("click", () => showToast(button.dataset.pending));
});

// La ficha queda accesible aunque el sitio sea estático o Google no responda.
const reviewList = document.getElementById("review-list");
const reviewSection = document.getElementById("reviews");
const reviewControls = reviewSection.querySelector(".carousel-controls");

function reviewUrl(value, allowedHosts) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password) return null;
    if (allowedHosts && !allowedHosts.some(host =>
      url.hostname === host || url.hostname.endsWith("." + host)
    )) return null;
    return url.href;
  } catch {
    return null;
  }
}

const mapsUrl = value => reviewUrl(value, ["google.com", "maps.app.goo.gl", "maps.google.com.ar"]);

function buildReview(review, index) {
  const original = mapsUrl(review?.googleMapsUri);
  const author = review?.authorAttribution;
  const stars = review?.rating;
  if (!original || !author?.displayName || !Number.isInteger(stars) || stars < 1 || stars > 5) return null;

  const card = document.getElementById("review-template").content.firstElementChild.cloneNode(true);
  const score = card.querySelector(".review-score span");
  score.textContent = "★".repeat(stars) + "☆".repeat(5 - stars);
  score.setAttribute("aria-label", stars + " de 5 estrellas");
  card.querySelector(".review-original").href = original;

  const label = card.querySelector(".review-name");
  label.textContent = author.displayName;
  const profile = mapsUrl(author.uri);
  if (profile) label.href = profile;
  const photo = reviewUrl(author.photoUri, ["googleusercontent.com", "gstatic.com"]);
  if (photo) {
    const avatar = card.querySelector("img");
    avatar.addEventListener("error", () => { avatar.hidden = true; }, { once: true });
    avatar.src = photo;
    avatar.hidden = false;
  }
  card.querySelector("small").textContent = review.relativePublishTimeDescription || "";

  const comment = card.querySelector(".review-comment");
  const body = review.originalText || review.text;
  comment.textContent = body?.text || "";
  if (body?.languageCode) comment.lang = body.languageCode;
  comment.id = "review-" + index;
  const toggle = card.querySelector(".review-more");
  toggle.setAttribute("aria-controls", comment.id);
  toggle.addEventListener("click", () => {
    const expanded = comment.classList.toggle("expanded");
    toggle.setAttribute("aria-expanded", String(expanded));
    toggle.textContent = expanded ? "Leer menos" : "Leer más";
  });
  return card;
}

function showReviews(place) {
  if (place?.id !== "ChIJc8-0_WG1vJURlPXyIQVjZdw") return;
  const link = mapsUrl(place.googleMapsLinks?.reviewsUri);
  if (link) document.getElementById("all-reviews").href = link;
  if (!Array.isArray(place.reviews)) return;
  const cards = place.reviews.map(buildReview).filter(Boolean);
  if (!cards.length) return;

  const providers = document.getElementById("review-providers");
  for (const source of place.attributions || []) {
    if (!source?.provider) continue;
    const uri = reviewUrl(source.providerUri);
    const credit = document.createElement(uri ? "a" : "span");
    credit.textContent = source.provider;
    if (uri) {
      credit.href = uri;
      credit.target = "_blank";
      credit.rel = "noopener noreferrer";
    }
    if (providers.childElementCount) providers.append(", ");
    providers.append(credit);
  }
  providers.hidden = !providers.childElementCount;
  reviewList.replaceChildren(...cards);
  reviewList.style.setProperty("--review-count", cards.length);
  reviewList.hidden = false;
  document.getElementById("review-source").hidden = false;
  refreshReviews();
}

async function loadReviews() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5500);
  try {
    const response = await fetch("./api/google-reviews.php", {
      headers: { Accept: "application/json" },
      credentials: "omit",
      cache: "no-store",
      signal: controller.signal
    });
    if (response.ok && response.headers.get("content-type")?.includes("application/json")) {
      showReviews(await response.json());
    }
  } catch {
    // El enlace directo sigue disponible sin inventar reseñas ni reintentar consultas facturables.
  } finally {
    clearTimeout(timeout);
  }
}

// Consultar una sola vez cuando la sección esté a la vista. GitHub Pages no ejecuta PHP.
if (/^https?:$/.test(location.protocol) && !location.hostname.endsWith(".github.io") &&
    "IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    if (!selectedProfile || !entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    loadReviews();
  });
  observer.observe(reviewSection);
}

function refreshReviews() {
  if (!reviewList.clientWidth) return;
  reviewControls.hidden = reviewList.scrollWidth <= reviewList.clientWidth + 1;
  reviewList.tabIndex = reviewControls.hidden ? -1 : 0;
  reviewList.querySelectorAll(".review-comment").forEach(comment => {
    if (!comment.clientHeight || comment.classList.contains("expanded")) return;
    comment.nextElementSibling.hidden = comment.scrollHeight <= comment.clientHeight + 1;
  });
}
new ResizeObserver(refreshReviews).observe(reviewList);
document.fonts.ready.then(refreshReviews);
document.querySelectorAll("[data-review]").forEach(control => {
  control.addEventListener("click", () => {
    const { children, scrollWidth, clientWidth, scrollLeft } = reviewList;
    if (children.length < 2 || scrollWidth <= clientWidth) return;

    // Usar la separación real entre tarjetas para evitar acumular redondeos al navegar.
    const step = children[1].getBoundingClientRect().left - children[0].getBoundingClientRect().left;
    const positions = Math.round((scrollWidth - clientWidth) / step) + 1;
    const current = Math.round(scrollLeft / step);
    const next = (current + Number(control.dataset.review) + positions) % positions;
    reviewList.scrollTo({ left: next * step, behavior: behavior() });
  });
});

document.querySelectorAll(".faq__items details").forEach(function (detail) {
  detail.addEventListener("toggle", function () {
    if (!detail.open) return;
    document.querySelectorAll(".faq__items details").forEach(function (other) {
      if (other !== detail) other.open = false;
    });
  });
});

document.getElementById("join-form").addEventListener("focusin", function () {
  if (!formStarted) {
    formStarted = true;
    trackEvent("aca_form_start", { profile: selectedProfile });
  }
});

document.getElementById("join-form").addEventListener("submit", function (event) {
  event.preventDefault();
  const form = event.currentTarget;
  if (!selectedProfile) {
    goToJoin();
    return;
  }
  form.elements.nombre.value = form.elements.nombre.value.trim();
  form.elements.apellido.value = form.elements.apellido.value.trim();
  form.elements.telefono.value = form.elements.telefono.value.trim();
  form.elements.email.value = form.elements.email.value.trim();
  const email = form.elements.email.value;
  const emailPattern = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
  if (!form.checkValidity() || form.elements.nombre.value.length < 2 || form.elements.apellido.value.length < 2 || form.elements.telefono.value.replace(/\D/g, "").length < 8 || !emailPattern.test(email)) {
    document.getElementById("form-status").textContent = "Revisá que el nombre, apellido, teléfono y email sean válidos.";
    form.reportValidity();
    return;
  }
  trackEvent("aca_form_submit_preview", { profile: selectedProfile });
  document.getElementById("form-status").textContent = "Vista previa: los datos se validaron correctamente. Falta conectar el formulario con el sistema de altas de ACA.";
});

const query = new URLSearchParams(window.location.search);
["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach(function (key) {
  const input = document.querySelector('[name="' + key + '"]');
  if (input) input.value = query.get(key) || "";
});
