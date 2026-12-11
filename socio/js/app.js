const PROFILE_DATA = {
  autonomia: {
    label: "Moverte con autonomía",
    eyebrow: "TU MOVILIDAD, A TU MANERA",
    title: "TODO PARA MOVERTE MEJOR",
    description: "Ser Socio ACA te permite contar con herramientas para gestionar tu movilidad, beneficios para ahorrar y asistencia cuando la necesitás.",
    cards: [
      { icon: "shield", title: "ASISTENCIA CUANDO LA NECESITÁS", copy: "Auxilio Mecánico 24/7 y asistencia geolocalizada ante imprevistos para moverte con confianza." },
      { icon: "phone", title: "ACA MÓVIL, SIEMPRE A MANO", copy: "Llevá la documentación de tu vehículo y tu Seguro digital en el celular." },
      { icon: "car", title: "BENEFICIOS QUE TE ACOMPAÑAN", copy: "Ahorrá en Combustibles, Lubricantes y Tiendas de nuestra Red de Estaciones." }
    ],
    ctaImage: "cta-autonomia.png",
    historyImage: "history-autonomia.png",
    benefits: {
      fuel: "benefit-autonomia-combustible.png",
      supermarkets: "benefit-autonomia-supermercados.png",
      hotels: "benefit-autonomia-hoteles.png",
      auxilio: "benefit-autonomia-auxilio.png",
      restaurants: "benefit-autonomia-salidas.png",
      auto: "benefit-autonomia-auto.png"
    }
  },
  respaldo: {
    label: "Contar con respaldo y seguridad",
    eyebrow: "LA TRANQUILIDAD DE CONTAR CON ACA",
    title: "Que tus planes sean lo importante",
    description: "Los recorridos cotidianos y las salidas en familia se disfrutan más cuando contás con respaldo. Ser Socio ACA es tener asistencia y servicios para moverte con más tranquilidad.",
    cards: [
      { icon: "tow", title: "AUXILIO MECÁNICO 24/7", copy: "Asistencia y remolque ante imprevistos en todo el país según tu cobertura." },
      { icon: "pin", title: "SIEMPRE HAY UN ACA CERCA", copy: "Nuestra Red Hotelera y de Estaciones están presentes a lo largo y ancho del país." },
      { icon: "shield", title: "EL RESPALDO TE ACOMPAÑA", copy: "Sea en tu auto o en otro vehículo, como Socio ACA contás con cobertura donde vos estés." }
    ],
    ctaImage: "cta-respaldo.png",
    historyImage: "history-respaldo.png",
    benefits: {
      fuel: "benefit-respaldo-combustible.png",
      supermarkets: "benefit-respaldo-supermercados.png",
      hotels: "benefit-respaldo-hoteles.png",
      auxilio: "benefit-respaldo-auxilio.png",
      restaurants: "benefit-respaldo-salidas.png",
      auto: "benefit-respaldo-auto.png"
    }
  },
  aventuras: {
    label: "Disfrutar de nuevas aventuras",
    eyebrow: "SIEMPRE HAY UN PRÓXIMO PLAN",
    title: "mucho por descubrir. más para disfrutar",
    description: "Ser Socio ACA te abre nuevas posibilidades para disfrutar tus planes con servicios, experiencias y beneficios que van más allá de la ruta.",
    cards: [
      { icon: "bed", title: "RED HOTELERA", copy: "Hoteles, hosterías, cabañas y opciones de alojamiento." },
      { icon: "coffee", title: "PARADAS EN RUTA", copy: "Estaciones y propuestas gastronómicas en ruta." },
      { icon: "compass", title: "MÁS EXPERIENCIAS", copy: "Beneficios en turismo, movilidad y actividades para disfrutar." }
    ],
    ctaImage: "cta-aventuras.png",
    historyImage: "history-aventuras.png",
    benefits: {
      fuel: "benefit-aventuras-combustible.png",
      supermarkets: "benefit-aventuras-supermercados.png",
      hotels: "benefit-aventuras-hoteles.png",
      auxilio: "benefit-aventuras-auxilio.png",
      restaurants: "benefit-aventuras-salidas.png",
      auto: "benefit-aventuras-auto.png"
    }
  }
};

const ICONS = {
  shield: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3 26 7v8c0 6-4 10-10 14C10 25 6 21 6 15V7z"/><path d="m11 16 3 3 7-8"/></svg>',
  phone: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="8" y="3" width="16" height="26" rx="3"/><path d="M13 7h6M15 25h2"/></svg>',
  car: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="m4 19 3-8h18l3 8v6H4zM7 19h18M9 25v3m14-3v3M9 11l2-4h10l2 4"/></svg>',
  tow: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 19 7 10h17l4 9v6H4zM7 19h20M9 25v3m14-3v3M9 10l2-4h9l3 4"/></svg>',
  pin: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 29s10-10 10-17a10 10 0 1 0-20 0c0 7 10 17 10 17Z"/><circle cx="16" cy="12" r="3"/></svg>',
  bed: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 26V8m24 18V15M4 19h24M4 14h9a4 4 0 0 1 4 4v1M17 15h7a4 4 0 0 1 4 4"/></svg>',
  coffee: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 12h18v9a6 6 0 0 1-6 6h-6a6 6 0 0 1-6-6zM24 15h2a4 4 0 0 1 0 8h-3M10 6c0-2 2-2 2-4m6 4c0-2 2-2 2-4"/></svg>',
  compass: '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="12"/><path d="m21 11-3 8-7 3 3-8z"/></svg>'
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

  document.getElementById("profile-eyebrow").textContent = profile.eyebrow;
  document.getElementById("profile-title").textContent = profile.title;
  document.getElementById("profile-description").textContent = profile.description;

  profile.cards.forEach(function (card, index) {
    const title = document.querySelector('[data-feature-title="' + index + '"]');
    const copy = document.querySelector('[data-feature-copy="' + index + '"]');
    const icon = document.querySelector('[data-feature-icon="' + index + '"]');
    if (title) title.textContent = card.title;
    if (copy) copy.textContent = card.copy;
    if (icon) icon.innerHTML = ICONS[card.icon] || ICONS.car;
  });

  document.getElementById("plan-image").src = "./assets/" + profile.ctaImage;
  document.getElementById("plan-image").alt = "Socios ACA disfrutando un viaje";
  document.querySelectorAll("[data-benefit-img]").forEach(function (img) {
    const key = img.dataset.benefitImg;
    if (profile.benefits[key]) img.src = "./assets/" + profile.benefits[key];
  });
  document.getElementById("history").style.setProperty("--history-image", 'url("' + new URL("./assets/" + profile.historyImage, document.baseURI).href + '")');
  document.getElementById("form-profile").value = profileId;

  document.getElementById("protected-content").hidden = false;
  document.getElementById("footer").hidden = false;
  document.body.classList.add("is-unlocked");
  document.getElementById("selector-status").textContent = "Seleccionaste: " + profile.label;

  trackEvent("aca_profile_selected", { profile: profileId, profile_label: profile.label });
}

function goToJoin() {
  if (!selectedProfile) {
    document.getElementById("selector").scrollIntoView({ behavior: "smooth", block: "start" });
    showToast("Elegí una forma de moverte para continuar.");
    return;
  }
  document.getElementById("contact").scrollIntoView({ behavior: "smooth", block: "start" });
  trackEvent("aca_join_cta_click", { profile: selectedProfile });
}

function goToLearn() {
  if (!selectedProfile) {
    document.getElementById("selector").scrollIntoView({ behavior: "smooth", block: "start" });
  } else {
    document.getElementById("profile-intro").scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

document.querySelectorAll(".profile-option").forEach(function (button) {
  button.addEventListener("click", function () {
    renderProfile(button.dataset.profile);
    document.getElementById("profile-title").focus({ preventScroll: true });
    document.getElementById("profile-intro").scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
  });
});

document.querySelectorAll('[data-action="join"]').forEach(function (button) {
  button.addEventListener("click", goToJoin);
});
document.querySelectorAll('[data-action="learn"]').forEach(function (button) {
  button.addEventListener("click", goToLearn);
});

document.querySelectorAll(".video-card").forEach(function (button) {
  button.addEventListener("click", function () {
    const dialog = document.getElementById("video-dialog");
    if (typeof dialog.showModal === "function") dialog.showModal();
  });
});
document.querySelector(".video-dialog__close").addEventListener("click", function () {
  document.getElementById("video-dialog").close();
});
document.getElementById("video-dialog").addEventListener("click", function (event) {
  if (event.target === this) this.close();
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

document.querySelectorAll('a[href="#footer"]').forEach(function (link) {
  link.addEventListener("click", function (event) {
    event.preventDefault();
    showToast("Falta vincular la URL legal oficial de ACA.");
  });
});
