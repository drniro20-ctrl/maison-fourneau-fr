/**
 * Maison Fourneau — Catalogue & Panier E-Commerce (Conforme GMC France)
 * Aucun faux compte à rebours, aucune fausse urgence, frais de port transparents et cohérents.
 */

const STORE_CONFIG = {
  name: "Maison Fourneau",
  legalName: "Maison Fourneau SAS",
  currency: "EUR",
  freeShippingThreshold: 75.00,
  standardShippingCost: 4.90,
  returnWindowDays: 30,
  supportEmail: "contact@maison-fourneau.fr",
  supportPhone: "+33 4 72 00 48 15",
  address: "24 Rue des Artisans, 69002 Lyon, France"
};

const PRODUCTS = [
  {
    id: "MF-COC-28",
    slug: "cocotte-fonte-emaillee-28cm",
    gtin: "3760412890014",
    title: "Cocotte Ovale en Fonte Émaillée 28 cm (4,7 L)",
    shortDesc: "Fonte épaisse à diffusion lente et homogène, intérieur émaillé lisse et bouton en acier inoxydable. Compatible tous feux dont induction et four.",
    price: 89.00,
    image: "assets/images/cocotte-fonte-28cm.jpg",
    category: "Cuisson & Mijotage",
    inStock: true
  },
  {
    id: "MF-PLN-40",
    slug: "planche-decouper-noyer-40cm",
    gtin: "3760412890021",
    title: "Planche à Découper en Bois de Noyer Massif (40 × 28 cm)",
    shortDesc: "Noyer massif certifié FSC épaisseur 3,5 cm avec rigole périphérique à jus. Préserve le tranchant des lames et résiste à l'humidité.",
    price: 49.00,
    image: "assets/images/planche-noyer-40cm.jpg",
    category: "Préparation & Découpe",
    inStock: true
  },
  {
    id: "MF-CTF-20",
    slug: "couteau-chef-forge-20cm",
    gtin: "3760412890038",
    title: "Couteau de Chef Forgé Acier Inoxydable 20 cm",
    shortDesc: "Lame pleine soie forgée en acier X50CrMoV15 et manche ergonomique en bois d'olivier naturel. Équilibre précis pour émincer et ciseler.",
    price: 59.00,
    image: "assets/images/couteau-chef-20cm.jpg",
    category: "Coutellerie",
    inStock: true
  },
  {
    id: "MF-POE-26",
    slug: "poele-inox-multicouche-26cm",
    gtin: "3760412890045",
    title: "Poêle en Acier Inoxydable 3-Plis 26 cm",
    shortDesc: "Structure tri-plis acier inoxydable 18/10 et cœur aluminium sans aucun revêtement chimique (0 % PFAS / PFOA). Compatible induction et four.",
    price: 69.00,
    image: "assets/images/poele-inox-26cm.jpg",
    category: "Cuisson & Saisie",
    inStock: true
  },
  {
    id: "MF-MLN-22",
    slug: "duo-moulins-hetre-francais-22cm",
    gtin: "3760412890052",
    title: "Duo Moulins à Poivre et Sel en Hêtre Français 22 cm",
    shortDesc: "Paire de moulins tournés en bois de hêtre issu de forêts françaises gérées durablement, mécanisme en céramique réglable anti-corrosion.",
    price: 39.00,
    image: "assets/images/duo-moulins-hetre-22cm.jpg",
    category: "Arts de la Table",
    inStock: true
  }
];

const CART_STORAGE_KEY = "mf_cart_v1";
const COOKIE_CONSENT_KEY = "mf_cookie_consent_v1";

function getRootPrefix() {
  return window.location.pathname.includes("/produits/") ? "../" : "";
}

function formatEUR(amount) {
  return amount.toFixed(2).replace(".", ",") + " €";
}

function getCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  updateCartBadges();
}

function getProductById(id) {
  return PRODUCTS.find((p) => p.id === id);
}

function addToCart(productId, qty = 1) {
  const product = getProductById(productId);
  if (!product) return;
  const parsedQty = Math.max(1, Math.min(20, parseInt(qty, 10) || 1));
  const cart = getCart();
  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty = Math.min(20, existing.qty + parsedQty);
  } else {
    cart.push({ id: productId, qty: parsedQty });
  }
  saveCart(cart);
  showToast(`« ${product.title} » ajouté au panier.`);
}

function updateItemQty(productId, newQty) {
  let cart = getCart();
  const qty = parseInt(newQty, 10);
  if (qty <= 0) {
    cart = cart.filter((item) => item.id !== productId);
  } else {
    const target = cart.find((item) => item.id === productId);
    if (target) target.qty = Math.min(20, qty);
  }
  saveCart(cart);
}

function removeFromCart(productId) {
  const cart = getCart().filter((item) => item.id !== productId);
  saveCart(cart);
}

function calculateCartTotals() {
  const cart = getCart();
  let subtotal = 0;
  let itemCount = 0;

  const detailedItems = cart
    .map((item) => {
      const product = getProductById(item.id);
      if (!product) return null;
      const lineTotal = product.price * item.qty;
      subtotal += lineTotal;
      itemCount += item.qty;
      return { ...product, qty: item.qty, lineTotal };
    })
    .filter(Boolean);

  const shipping =
    subtotal === 0
      ? 0
      : subtotal >= STORE_CONFIG.freeShippingThreshold
      ? 0
      : STORE_CONFIG.standardShippingCost;

  const total = subtotal + shipping;
  const includedVAT = total - total / 1.2; // TVA 20 % incluse

  return {
    items: detailedItems,
    itemCount,
    subtotal,
    shipping,
    total,
    includedVAT
  };
}

function updateCartBadges() {
  const { itemCount } = calculateCartTotals();
  document.querySelectorAll("[data-cart-count]").forEach((el) => {
    el.textContent = itemCount;
  });
}

function showToast(message) {
  let toast = document.getElementById("mf-toast");
  const prefix = getRootPrefix();
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "mf-toast";
    toast.className = "toast-notification";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<span>${message}</span> <a href="${prefix}panier.html">Voir le panier</a>`;
  requestAnimationFrame(() => toast.classList.add("visible"));
  clearTimeout(window.__mfToastTimer);
  window.__mfToastTimer = setTimeout(() => {
    toast.classList.remove("visible");
  }, 3800);
}

function initCookieBanner() {
  try {
    if (localStorage.getItem(COOKIE_CONSENT_KEY)) return;
  } catch (e) {
    return;
  }
  const prefix = getRootPrefix();
  const banner = document.createElement("aside");
  banner.className = "cookie-banner active";
  banner.setAttribute("aria-label", "Gestion des cookies (RGPD)");
  banner.innerHTML = `
    <p>
      <strong>Respect de votre vie privée (RGPD) :</strong> Maison Fourneau utilise des cookies strictement nécessaires au fonctionnement du panier et, avec votre accord, des cookies de mesure d'audience anonymisée.
      Consultez notre <a href="${prefix}confidentialite.html" style="text-decoration:underline;font-weight:600;">Politique de Confidentialité</a>.
    </p>
    <div class="cookie-actions">
      <button type="button" class="btn btn-primary" data-cookie-choice="accepted">Tout accepter</button>
      <button type="button" class="btn btn-outline" data-cookie-choice="essential">Continuer sans accepter</button>
    </div>
  `;
  document.body.appendChild(banner);
  banner.querySelectorAll("[data-cookie-choice]").forEach((btn) => {
    btn.addEventListener("click", () => {
      localStorage.setItem(COOKIE_CONSENT_KEY, btn.getAttribute("data-cookie-choice"));
      banner.remove();
    });
  });
}

function initCommonUI() {
  updateCartBadges();
  initCookieBanner();

  // Mobile Menu Toggle
  const menuBtn = document.querySelector("[data-mobile-toggle]");
  const nav = document.querySelector("[data-main-nav]");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
  }

  // Add to cart buttons
  document.querySelectorAll("[data-add-to-cart]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-add-to-cart");
      const qtyInputId = btn.getAttribute("data-qty-input");
      const qty = qtyInputId ? document.getElementById(qtyInputId)?.value : 1;
      addToCart(id, qty);
    });
  });

  // PDP Quantity +/- buttons
  document.querySelectorAll("[data-qty-step]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = btn.parentElement.querySelector("input");
      if (!input) return;
      const step = parseInt(btn.getAttribute("data-qty-step"), 10);
      const next = Math.max(1, Math.min(20, (parseInt(input.value, 10) || 1) + step));
      input.value = next;
    });
  });
}

/* Render Cart Page (panier.html) */
function renderCartPage() {
  const container = document.getElementById("cart-page-root");
  if (!container) return;

  const { items, subtotal, shipping, total, includedVAT } = calculateCartTotals();
  const prefix = getRootPrefix();

  if (items.length === 0) {
    container.innerHTML = `
      <div class="surface-card" style="text-align:center; padding: 56px 24px;">
        <h2 style="font-family: var(--font-serif); font-size: 1.9rem; margin:0 0 10px;">Votre panier est vide</h2>
        <p style="color: var(--text-muted); margin: 0 0 24px;">Découvrez nos 5 ustensiles essentiels conçus pour durer en cuisine.</p>
        <a href="${prefix}boutique.html" class="btn btn-primary">Découvrir la collection</a>
      </div>
    `;
    return;
  }

  const remainingForFree = Math.max(0, STORE_CONFIG.freeShippingThreshold - subtotal);
  const shippingNotice =
    remainingForFree === 0
      ? `<div class="info-callout" style="margin-top:0;">Livraison standard Colissimo <strong>offerte (0,00 €)</strong> sur votre commande en France métropolitaine.</div>`
      : `<div class="info-callout" style="margin-top:0;">Ajoutez <strong>${formatEUR(remainingForFree)}</strong> pour bénéficier de la livraison standard offerte dès ${formatEUR(STORE_CONFIG.freeShippingThreshold)} (sinon ${formatEUR(STORE_CONFIG.standardShippingCost)}).</div>`;

  const rowsHtml = items
    .map(
      (item) => `
      <div class="cart-item">
        <a href="${prefix}produits/${item.slug}.html">
          <img src="${prefix}${item.image}" alt="${item.title}" class="cart-item-thumb">
        </a>
        <div>
          <a href="${prefix}produits/${item.slug}.html" style="font-weight:600; font-size:1.02rem;">${item.title}</a>
          <div style="font-size:0.82rem; color:var(--text-light); margin-top:3px;">Réf : ${item.id} • En stock (Expédition 24/48h)</div>
          <div style="font-weight:600; margin-top:6px;">${formatEUR(item.price)} <span style="font-weight:400; font-size:0.8rem; color:var(--text-light);">TTC / unité</span></div>
        </div>
        <div class="cart-item-actions" style="display:flex; align-items:center; gap:14px;">
          <div class="qty-selector">
            <button type="button" aria-label="Diminuer la quantité" onclick="changeCartQty('${item.id}', ${item.qty - 1})">−</button>
            <input type="number" value="${item.qty}" min="1" max="20" aria-label="Quantité" onchange="changeCartQty('${item.id}', this.value)">
            <button type="button" aria-label="Augmenter la quantité" onclick="changeCartQty('${item.id}', ${item.qty + 1})">+</button>
          </div>
          <div style="min-width:86px; text-align:right; font-weight:700;">${formatEUR(item.lineTotal)}</div>
          <button type="button" onclick="deleteCartItem('${item.id}')" aria-label="Supprimer l'article" style="background:none;border:none;color:var(--danger);cursor:pointer;font-size:0.85rem;text-decoration:underline;">Retirer</button>
        </div>
      </div>
    `
    )
    .join("");

  container.innerHTML = `
    <div class="cart-layout">
      <div class="surface-card">
        ${shippingNotice}
        <div>${rowsHtml}</div>
      </div>
      <aside class="surface-card">
        <h2 style="margin:0 0 16px; font-size:1.25rem;">Récapitulatif de commande</h2>
        <div class="summary-row">
          <span>Sous-total TTC</span>
          <strong>${formatEUR(subtotal)}</strong>
        </div>
        <div class="summary-row">
          <span>Livraison Colissimo (France, 3–6 j. ouvrés)</span>
          <strong>${shipping === 0 ? "Offerte (0,00 €)" : formatEUR(shipping)}</strong>
        </div>
        <div class="summary-row total">
          <span>Total TTC</span>
          <span>${formatEUR(total)}</span>
        </div>
        <div style="font-size:0.8rem; color:var(--text-light); margin-bottom:20px;">
          Dont TVA (20 %) incluse : ${formatEUR(includedVAT)}
        </div>
        <a href="${prefix}commande.html" class="btn btn-primary btn-block">Passer à la commande</a>
        <div style="margin-top:18px; padding-top:16px; border-top:1px solid var(--border-color); font-size:0.82rem; color:var(--text-muted);">
          <p style="margin:0 0 8px;">• Retour sous 30 jours (conformément à notre <a href="${prefix}retours.html" style="text-decoration:underline;">Politique de retour</a>)</p>
          <p style="margin:0 0 10px;">• Garantie légale de conformité de 2 ans</p>
          <div class="payment-badges">
            <span class="pay-badge">CB</span>
            <span class="pay-badge">VISA</span>
            <span class="pay-badge">MASTERCARD</span>
            <span class="pay-badge">APPLE PAY</span>
          </div>
        </div>
      </aside>
    </div>
  `;
}

window.changeCartQty = function (id, qty) {
  updateItemQty(id, qty);
  renderCartPage();
};

window.deleteCartItem = function (id) {
  removeFromCart(id);
  renderCartPage();
};

/* Render Checkout Page (commande.html) */
function renderCheckoutPage() {
  const root = document.getElementById("checkout-summary-box");
  const form = document.getElementById("checkout-form");
  if (!root || !form) return;

  const { items, subtotal, shipping, total, includedVAT } = calculateCartTotals();

  if (items.length === 0) {
    root.innerHTML = `<p style="color:var(--text-muted);">Votre panier est vide. <a href="boutique.html" style="text-decoration:underline;font-weight:600;">Retourner à la boutique</a>.</p>`;
    const submitBtn = form.querySelector("button[type='submit']");
    if (submitBtn) submitBtn.disabled = true;
    return;
  }

  root.innerHTML = `
    <div style="display:grid; gap:12px; margin-bottom:16px; padding-bottom:16px; border-bottom:1px solid var(--border-color);">
      ${items
        .map(
          (i) => `
        <div style="display:flex; justify-content:space-between; gap:12px; font-size:0.9rem;">
          <span>${i.qty} × ${i.title}</span>
          <strong>${formatEUR(i.lineTotal)}</strong>
        </div>`
        )
        .join("")}
    </div>
    <div class="summary-row">
      <span>Sous-total TTC</span>
      <span>${formatEUR(subtotal)}</span>
    </div>
    <div class="summary-row">
      <span>Livraison Colissimo Suivi (France)</span>
      <span>${shipping === 0 ? "0,00 € (Offerte)" : formatEUR(shipping)}</span>
    </div>
    <div class="summary-row total">
      <span>Total à régler TTC</span>
      <span>${formatEUR(total)}</span>
    </div>
    <div style="font-size:0.78rem; color:var(--text-light); margin-top:4px;">
      Dont TVA française (20 %) : ${formatEUR(includedVAT)} — Aucun frais caché.
    </div>
  `;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const orderRef = "MF-FR-" + Math.floor(100000 + Math.random() * 900000);
    saveCart([]);
    const wrapper = document.getElementById("checkout-page-wrapper");
    wrapper.innerHTML = `
      <div class="surface-card" style="max-width:680px; margin:0 auto; text-align:center; padding:48px 32px;">
        <span class="stock-pill" style="margin-bottom:14px;">Commande enregistrée</span>
        <h1 style="font-family:var(--font-serif); font-size:2.2rem; margin:0 0 12px;">Merci pour votre commande</h1>
        <p style="color:var(--text-muted); margin:0 0 18px;">
          Votre référence de commande est <strong>${orderRef}</strong>. Un e-mail récapitulatif contenant votre facture TTC et votre lien de suivi Colissimo vous sera envoyé dès l'expédition (sous 1 à 2 jours ouvrés).
        </p>
        <p style="font-size:0.88rem; color:var(--text-light); margin-bottom:28px;">
          Besoin d'aide ? Notre service client basé à Lyon est joignable au <strong>${STORE_CONFIG.supportPhone}</strong> ou à <strong>${STORE_CONFIG.supportEmail}</strong>.
        </p>
        <a href="index.html" class="btn btn-primary">Retour à l'accueil</a>
      </div>
    `;
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initCommonUI();
  renderCartPage();
  renderCheckoutPage();
});
