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
  track.querySelectorAll(".will-enter").forEach(card => entranceObserver?.unobserve(card));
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
  watchProfile();
  refreshReviews();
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

const benefitGrid = document.getElementById("benefit-grid");
const permitCard = benefitGrid.querySelector('[data-benefit-img="pic"]').closest("article");
const outingsCard = benefitGrid.querySelector('[data-benefit-img="salidas"]').closest("article");
const benefitCopy = Array.from(benefitGrid.querySelectorAll("[data-mobile]"), el => ({
  el, desktop: el.textContent, mobile: el.dataset.mobile
}));

function updateBenefitText() {
  outingsCard.querySelector("p").textContent = selectedProfile === "autonomia" || small.matches
    ? "Disfrutá beneficios en gastronomía, entretenimiento y actividades para compartir."
    : "Gastronomía, entretenimiento y actividades para compartir.";
  document.getElementById("benefit-verb").textContent =
    selectedProfile === "autonomia" || small.matches ? "podés" : "podrías";
  if (selectedProfile === "autonomia") {
    const copy = document.querySelector(".feature-card:last-child p");
    copy.textContent = small.matches ? "Ahorrá en Combustibles, Lubricantes y Tiendas de nuestra Red de Estaciones." :
      PROFILE_DATA.autonomia.cards[2].copy;
  }
}
function updateLayout() {
  benefitCopy.forEach(({el, desktop, mobile}) => {
    el.textContent = small.matches ? mobile : desktop;
  });
  benefitGrid.insertBefore(permitCard, small.matches ? null : outingsCard);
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

// Cada grupo entra una vez. Solo se reinicia la presentación que cambia de perfil.
const entranceObserver = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
  for (const {target, isIntersecting} of entries) {
    if (!isIntersecting) continue;
    entranceObserver.unobserve(target);
    target.classList.remove("will-enter");
    if (!reduceMotion.matches) target.classList.add("entered");
  }
}, {rootMargin: "0px 0px 24px"}) : null;

function observeEntrance(selector) {
  if (!entranceObserver || reduceMotion.matches) return;
  document.querySelectorAll(selector).forEach(element => {
    element.classList.remove("entered");
    element.classList.add("will-enter");
    entranceObserver.observe(element);
  });
}

function watchProfile() {
  observeEntrance(".profile-intro .section-heading, .feature-card");
  featurePager.update();
  benefitPager.update();
}

observeEntrance([
  ".selector .eyebrow", ".selector h2", ".selector__intro", ".profile-option",
  ".next-plan h2", ".next-plan__lead", ".join-steps li", ".next-plan__photo", ".starting-options",
  ".benefits .section-heading", ".benefit-card", ".savings-claim", ".alliance-card",
  ".reviews .section-heading", ".review-list", ".assistance .section-heading", ".assistance-card",
  ".history__copy", ".stat-card", ".faq__intro", ".faq__items", ".contact__copy", ".contact-form"
].join(","));

// El gesto, el foco de teclado y los botones usan la misma posición de scroll.
function mobilePager(track, count, label) {
  const pager = document.createElement("div");
  pager.className = "mobile-pager";
  pager.setAttribute("role", "group");
  pager.setAttribute("aria-label", label);
  track.after(pager);
  const buttons = Array.from({length: count}, (_, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-controls", track.id);
    button.setAttribute("aria-label", label + " " + (index + 1) + " de " + count);
    button.addEventListener("click", () => {
      track.scrollTo({left: index * step(), behavior: behavior()});
    });
    pager.append(button);
    return button;
  });

  function step() {
    return (track.scrollWidth - track.clientWidth) / (count - 1);
  }

  let current = -1;
  function update() {
    if (!small.matches || !track.clientWidth) return;
    const index = Math.max(0, Math.min(count - 1, Math.round(track.scrollLeft / (step() || 1))));
    if (current === index) return;
    buttons[current]?.removeAttribute("aria-current");
    buttons[index].setAttribute("aria-current", "true");
    current = index;
  }
  track.addEventListener("scroll", update, {passive: true});
  if ("ResizeObserver" in window) new ResizeObserver(update).observe(track);
  else window.addEventListener("resize", update);
  return {update};
}

const featurePager = mobilePager(document.getElementById("feature-track"), PROFILE_DATA.autonomia.cards.length, "Destacado");
const benefitPager = mobilePager(benefitGrid, benefitGrid.children.length, "Descuento");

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

// La entrega lleva la sección oculta. Solo la vista de revisión carga los ejemplos.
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

  return reviewCard({
    name: author.displayName, stars, original,
    body: review.originalText || review.text,
    date: review.relativePublishTimeDescription,
    profile: mapsUrl(author.uri),
    photo: reviewUrl(author.photoUri, ["googleusercontent.com", "gstatic.com"])
  }, index);
}

function reviewCard({name, stars, body, date, original, profile, photo}, index) {
  const card = document.getElementById("review-template").content.firstElementChild.cloneNode(true);
  const score = card.querySelector(".review-score span");
  score.textContent = "★".repeat(stars) + "☆".repeat(5 - stars);
  score.setAttribute("aria-label", stars + " de 5 estrellas");
  const source = card.querySelector(".review-original");
  if (original) {
    source.href = original;
  } else {
    const sample = document.createElement("small");
    sample.textContent = "Ejemplo";
    source.replaceWith(sample);
    const initials = document.createElement("span");
    initials.className = "review-initials";
    initials.setAttribute("aria-hidden", "true");
    initials.textContent = name.split(" ").map(part => part[0]).join("");
    card.querySelector(".review-author").prepend(initials);
  }

  const label = card.querySelector(".review-name");
  label.textContent = name;
  if (profile) label.href = profile;
  if (photo) {
    const avatar = card.querySelector("img");
    avatar.addEventListener("error", () => { avatar.hidden = true; }, { once: true });
    avatar.src = photo;
    avatar.hidden = false;
  }
  card.querySelector(".review-author small").textContent = date || "";

  const comment = card.querySelector(".review-comment");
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
  document.getElementById("review-source").hidden = false;
  renderReviews(cards);
}

function renderReviews(cards) {
  reviewList.replaceChildren(...cards);
  reviewList.style.setProperty("--review-count", cards.length);
  reviewList.hidden = false;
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

// El servidor de ACA nunca debe importar datos de muestra ni consultar Google
// mientras la sección tenga el atributo hidden.
if (location.hostname === "devdamig-dev.github.io" && location.pathname.startsWith("/aca/socio/")) {
  import("./reviews-preview.js?v=1").then(({examples}) => {
    reviewSection.querySelector(".eyebrow").textContent = "Reseñas de ejemplo";
    reviewSection.querySelector(".section-heading p:last-child").textContent =
      "La mejor forma de conocer lo que significa ser Socio ACA es escuchar a quienes ya cuentan con nuestros servicios y beneficios.";
    reviewControls.setAttribute("aria-label", "Navegar por los ejemplos");
    reviewList.setAttribute("aria-label", "Comentarios de ejemplo");
    reviewSection.hidden = false;
    renderReviews(examples.map(reviewCard));
  }).catch(() => { reviewSection.hidden = true; });
} else if (!reviewSection.hidden && /^https?:$/.test(location.protocol) && "IntersectionObserver" in window) {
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
if ("ResizeObserver" in window) new ResizeObserver(refreshReviews).observe(reviewList);
else window.addEventListener("resize", refreshReviews);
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

const faqItems = document.querySelector(".faq__items");
const questions = faqItems.querySelectorAll("details");
questions.forEach(detail => {
  detail.addEventListener("toggle", async () => {
    if (!detail.open) return;
    const initialScroll = window.scrollY;
    questions.forEach(other => {
      if (other !== detail) other.open = false;
    });

    // Al cerrar una respuesta larga puede quedar la siguiente fuera de pantalla.
    // Esperar el tamaño final y respetar el desplazamiento manual del visitante.
    if (!detail.getClientRects().length) return;
    const animations = faqItems.getAnimations?.({subtree: true}) || [];
    if (animations.length) await Promise.allSettled(animations.map(a => a.finished));
    if (!detail.open || window.scrollY !== initialScroll) return;
    const box = detail.getBoundingClientRect();
    if (box.top < 0 || box.bottom > window.innerHeight) {
      detail.scrollIntoView({ block: box.height > window.innerHeight ? "start" : "nearest", behavior: behavior() });
    }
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
