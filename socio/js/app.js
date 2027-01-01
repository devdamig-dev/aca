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
const landing = document.documentElement.dataset.landing;

// Integración opcional de Sistemas. El HTML es la fuente inicial de todos los valores.
// Una actualización externa reemplaza texto, nunca HTML ni atributos de navegación.
window.ACASocios = Object.freeze({
  actualizar(valores) {
    if (!valores || typeof valores !== "object") return;
    document.querySelectorAll("[data-aca]").forEach(node => {
      const key = node.dataset.aca;
      if (!Object.prototype.hasOwnProperty.call(valores, key)) return;
      const value = valores[key];
      if (typeof value !== "string") return;
      const text = value.trim();
      if (text || key.startsWith("cuota-") || key.startsWith("promo-2-")) {
        node.textContent = text;
      }
    });
  }
});

function trackEvent(name, payload) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(Object.assign({ event: name, landing }, payload || {}));
}

// Las tres fotos están debajo de la portada. Anticipar la carga al bajar
// o al ir directo desde el botón, incluso con teclado o movimiento reducido.
const profileGrid = document.querySelector(".profile-grid");
function loadProfilePhotos() {
  profileGrid.querySelectorAll("img[data-selector-src]").forEach(img => {
    img.src = img.dataset.selectorSrc;
    img.removeAttribute("data-selector-src");
  });
}

if ("IntersectionObserver" in window) {
  const cardsObserver = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    loadProfilePhotos();
    cardsObserver.disconnect();
  }, {rootMargin: "180px 0px"});
  cardsObserver.observe(profileGrid);

  const backgroundObserver = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      target.classList.remove("fondo-pendiente");
      backgroundObserver.unobserve(target);
    }
  }, {rootMargin: "900px 0px"});
  document.querySelectorAll("#history, #contact").forEach(section => {
    section.classList.add("fondo-pendiente");
    backgroundObserver.observe(section);
  });
} else {
  loadProfilePhotos();
}

profileGrid.addEventListener("focusin", loadProfilePhotos, {once: true});
document.querySelector('[data-action="learn"]').addEventListener("pointerdown", loadProfilePhotos, {once: true});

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
  document.getElementById("protected-content").hidden = false;
  document.getElementById("footer").hidden = false;
  document.getElementById("selector-status").textContent = "Seleccionaste: " + profile.label;

  track.scrollLeft = 0;
  document.getElementById("benefit-grid").scrollLeft = 0;
  updateBenefitText();
  watchProfile();
  document.dispatchEvent(new Event("aca:perfil"));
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
  ".next-plan h2", ".next-plan__lead", ".join-steps li", ".next-plan__photo", ".starting-options", ".promo-option",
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

document.querySelectorAll('[data-action="join"]').forEach(link => {
  link.addEventListener("click", () => {
    trackEvent("aca_join_cta_click", {
      profile: selectedProfile,
      section: link.closest("section,header")?.id,
      promotion: link.dataset.promo || null
    });
  });
});
document.querySelector('[data-action="learn"]').addEventListener("click", () => {
  if (selectedProfile) navigateTo("profile-intro","profile-title");
  else {
    loadProfilePhotos();
    navigateTo("selector","selector-title");
  }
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

const form = document.getElementById("join-form");
const statusMessage = document.getElementById("form-status");
const fields = form.elements;
let submitting = false;

// Sin receptor configurado, en ACA se ofrece un canal real antes de pedir datos.
const contactFallback = document.querySelector(".contact-unavailable");
if (contactFallback && !form.hasAttribute("data-prueba") && !form.getAttribute("action")?.trim()) {
  form.hidden = true;
  contactFallback.hidden = false;
}

form.addEventListener("input", event => {
  event.target.setCustomValidity?.("");
  if (event.target === fields.codigo_area) fields.telefono.setCustomValidity("");
  if (!submitting) statusMessage.textContent = "";
});

function validateContact() {
  for (const input of [fields.nombre, fields.apellido, fields.codigo_area, fields.telefono, fields.email]) {
    input.value = input.value.trim();
    input.setCustomValidity("");
  }
  for (const input of [fields.nombre, fields.apellido]) {
    if (input.value.length < 2) input.setCustomValidity("Completá este campo con al menos dos caracteres.");
  }
  const local = fields.telefono.value.replace(/[\s-]/g, "");
  if (!/^[1-9]\d{1,3}$/.test(fields.codigo_area.value)) {
    fields.codigo_area.setCustomValidity("Ingresá el código de área sin el 0.");
  } else if (!/^\d{6,8}$/.test(local) || local.length + fields.codigo_area.value.length !== 10) {
    fields.telefono.setCustomValidity("El código y el teléfono deben sumar 10 dígitos, sin el 0 ni el 15.");
  }
  if (fields.email.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@.]+$/.test(fields.email.value)) {
    fields.email.setCustomValidity("Ingresá un email válido.");
  }
  fields.privacidad.setCustomValidity(fields.privacidad.checked ? "" : "Aceptá la política de privacidad para solicitar el contacto.");
  if (!form.checkValidity()) {
    statusMessage.textContent = form.querySelector(":invalid:not(fieldset)")?.validationMessage || "Revisá los campos indicados.";
    form.reportValidity();
    return false;
  }
  return true;
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (submitting || !selectedProfile || !validateContact()) return;
  const destination = form.getAttribute("action")?.trim();
  if (!destination) {
    if (form.hasAttribute("data-prueba")) {
      trackEvent("aca_form_submit_preview", { profile: selectedProfile });
      statusMessage.textContent = "Datos válidos. Esta vista de prueba no envía la consulta.";
    } else {
      statusMessage.textContent = "El formulario todavía no está disponible. Tus datos no se enviaron.";
    }
    return;
  }

  // El servidor de ACA confirma la recepción. No pasar datos personales a GTM.
  const button = form.querySelector('[type="submit"]');
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 12000);
  const profile = selectedProfile;
  submitting = true;
  button.disabled = true;
  form.setAttribute("aria-busy", "true");
  statusMessage.textContent = "Enviando tu consulta…";
  try {
    const data = new FormData(form);
    data.set("telefono", data.get("telefono").replace(/[\s-]/g, ""));
    const response = await fetch(destination, {
      method: "POST", mode: "same-origin", redirect: "error", body: data,
      headers: {Accept: "application/json"}, signal: controller.signal
    });
    if (!response.ok || (await response.json())?.ok !== true) throw new Error("Sin confirmación");
    trackEvent("aca_contact_confirmed", {profile});
    form.reset();
    fields.perfil.value = selectedProfile;
    formStarted = false;
    statusMessage.textContent = "Recibimos tu consulta. Te vamos a contactar.";
  } catch {
    statusMessage.textContent = "No pudimos confirmar el envío. Revisá tu conexión y volvé a intentarlo.";
  } finally {
    clearTimeout(timeout);
    form.removeAttribute("aria-busy");
    button.disabled = false;
    submitting = false;
  }
});

const query = new URLSearchParams(window.location.search);
["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach(function (key) {
  const input = document.querySelector('[name="' + key + '"]');
  if (input) input.value = query.get(key) || "";
});
