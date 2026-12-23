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
if (location.hostname === "devdamig-dev.github.io" && location.pathname.startsWith("/aca/socio/ia/")) {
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

document.addEventListener("aca:perfil", () => {
  reviewList.scrollLeft = 0;
  refreshReviews();
});
