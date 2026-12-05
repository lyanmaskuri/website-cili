/* =========================================================
   SCRIPT.JS - Logik laman web (jangan edit jika tidak perlu)
   Troli, bahasa dan carian disimpan dalam localStorage.
   ========================================================= */

/* ---------- BANTUAN ---------- */
const $ = (id) => document.getElementById(id);
const LANG_KEY = "csa_lang";
const CART_KEY = "csa_cart";

let currentLang = localStorage.getItem(LANG_KEY) || "bm";
let currentCat = "all";
let searchText = "";

function formatRM(n) {
  return "RM " + Number(n).toFixed(2);
}

/* ---------- GAMBAR: papar fail atau kotak pelekat ---------- */
// letak(true/false) bermaksud: jika fail gambar tiada, tunjuk kotak berlabel.
function makePhoto(fileName, labelText, wrapClass) {
  const wrap = document.createElement("div");
  if (wrapClass) wrap.className = wrapClass;
  const img = document.createElement("img");
  img.className = "photo";
  img.alt = TEXT[currentLang][labelText] || "";
  img.loading = "lazy";
  img.onerror = function () {
    // Gambar tiada - papar kotak pelekat berlabel supaya susun atur tidak pecah.
    img.remove();
    const box = document.createElement("div");
    box.className = "ph-box";
    box.textContent = (TEXT[currentLang][labelText] || "") + " — " + fileName;
    wrap.appendChild(box);
  };
  img.src = "images/" + fileName;
  wrap.appendChild(img);
  return wrap;
}

/* ---------- TERJEMAH TEKS HALAMAN ---------- */
function applyLanguage() {
  document.documentElement.lang = currentLang;
  const t = TEXT[currentLang];
  document.querySelectorAll("[data-lang]").forEach(el => {
    const key = el.getAttribute("data-lang");
    if (t[key] !== undefined) el.textContent = t[key];
  });
  document.querySelectorAll("[data-lang-ph]").forEach(el => {
    const key = el.getAttribute("data-lang-ph");
    if (t[key] !== undefined) el.setAttribute("placeholder", t[key]);
  });
  document.title = currentLang === "bm"
    ? "Cili Segar Abah - Kedai Cili Kg Baru Batu 16"
    : "Cili Segar Abah - Chili Shop Kg Baru Batu 16";
  // Butang bahasa menunjukkan bahasa seterusnya
  const next = currentLang === "bm" ? "EN" : "BM";
  ["langBtnDesktop", "langBtnMobile"].forEach(id => {
    const b = $(id);
    if (b) b.textContent = next;
  });
  localStorage.setItem(LANG_KEY, currentLang);
}

function toggleLang() {
  currentLang = currentLang === "bm" ? "en" : "bm";
  applyLanguage();
  if (typeof renderProducts === "function") renderProducts();
  if (typeof renderCart === "function") renderCart();
  if (typeof renderGallery === "function") renderGallery();
}

/* ---------- KATALOG ---------- */
function productMatches(p) {
  const name = PRODUCT_NAMES[p.id][currentLang].toLowerCase();
  const bmName = PRODUCT_NAMES[p.id].bm.toLowerCase();
  const q = searchText.trim().toLowerCase();
  const okCat = currentCat === "all" || p.category === currentCat;
  const okSearch = q === "" || name.includes(q) || bmName.includes(q);
  return okCat && okSearch;
}

function renderProducts() {
  const grid = $("productGrid");
  if (!grid) return;
  grid.innerHTML = "";
  const list = CONFIG.products.filter(productMatches);
  const noRes = $("noResult");
  if (noRes) noRes.hidden = list.length > 0;

  list.forEach(p => {
    const card = document.createElement("div");
    card.className = "card";

    card.appendChild(makePhoto(p.image, labelForProduct(p.id), "ph-wrap"));

    const h3 = document.createElement("h3");
    h3.textContent = PRODUCT_NAMES[p.id][currentLang];
    card.appendChild(h3);

    const price = document.createElement("p");
    price.className = "price";
    price.textContent = formatRM(CONFIG.pricePerUnit) + " " + TEXT[currentLang].perUnit;
    card.appendChild(price);

    const btn = document.createElement("button");
    if (p.stock) {
      btn.className = "btn";
      btn.textContent = TEXT[currentLang].addToCart;
      btn.addEventListener("click", () => addToCart(p.id));
    } else {
      btn.className = "btn";
      btn.disabled = true;
      btn.textContent = TEXT[currentLang].outOfStock;
    }
    card.appendChild(btn);
    grid.appendChild(card);
  });
}

// Kunci label gambar mengikut id produk (rujuk lang.js)
function labelForProduct(id) {
  const map = { "cili-padi-kampung": "imgCiliPadi", "cili-bara": "imgCiliMerah", "cili-padi-siam": "imgCiliHijau" };
  return map[id] || "imgCiliPadi";
}

/* ---------- TROLI ---------- */
let cart = {};
try { cart = JSON.parse(localStorage.getItem(CART_KEY)) || {}; } catch (e) { cart = {}; }

let lastCartCount = 0;

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function cartCount() {
  return Object.values(cart).reduce((a, b) => a + b, 0);
}

function cartTotal() {
  return Object.entries(cart).reduce((sum, [id, grams]) => {
    return sum + (CONFIG.pricePerUnit * grams / CONFIG.unitKg);
  }, 0);
}

/* Papar berat: "500 g", tetapi "1 kg" bila sampai 1000 g */
function formatWeight(grams) {
  if (grams >= CONFIG.unitKg) {
    const kg = grams / CONFIG.unitKg;
    return (kg % 1 === 0 ? kg : kg.toFixed(1)) + " kg";
  }
  return grams + " g";
}

function addToCart(id) {
  cart[id] = (cart[id] || 0) + CONFIG.perGram;
  saveCart();
  renderCart();
  showToast(PRODUCT_NAMES[id][currentLang] + " — " + TEXT[currentLang].addedToast);
}

/* Mesej kecil di bawah skrin bila cili ditambah */
let toastTimer = null;
function showToast(msg) {
  let t = $("toast");
  if (!t) {
    t = document.createElement("div");
    t.id = "toast";
    t.setAttribute("role", "status");
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

/* Nombor troli melompat sekejap bila bertambah */
function bumpCartCount() {
  ["cartCountDesktop", "cartCountMobile"].forEach(cid => {
    const el = $(cid);
    if (!el) return;
    el.classList.remove("cart-bump");
    void el.offsetWidth; /* paksa restart animasi */
    el.classList.add("cart-bump");
  });
}

function changeQty(id, delta) {
  if (!(id in cart)) return;
  cart[id] += delta * CONFIG.perGram;
  if (cart[id] <= 0) delete cart[id];
  saveCart();
  renderCart();
}

function renderCart() {
  const itemsBox = $("cartItems");
  if (!itemsBox) return;
  itemsBox.innerHTML = "";
  // Buang item troli lama yang id produknya sudah tidak wujud
  Object.keys(cart).forEach(id => {
    if (!PRODUCT_NAMES[id]) delete cart[id];
  });
  saveCart();
  const ids = Object.keys(cart);
  const newCount = cartCount();

  // Bilangan troli di menu (lompat bila bertambah)
  ["cartCountDesktop", "cartCountMobile"].forEach(cid => {
    const el = $(cid);
    if (el) el.textContent = newCount;
  });
  if (newCount > lastCartCount) bumpCartCount();
  lastCartCount = newCount;

  const emptyEl = $("cartEmpty");
  const totalRow = $("cartTotalRow");
  if (ids.length === 0) {
    emptyEl.hidden = false;
    totalRow.hidden = true;
  } else {
    emptyEl.hidden = true;
    totalRow.hidden = false;

    ids.forEach(id => {
      const grams = cart[id];
      const row = document.createElement("div");
      row.className = "cart-item";

      const info = document.createElement("div");
      info.className = "cart-item-info";
      info.innerHTML =
        '<div class="ci-name">' + PRODUCT_NAMES[id][currentLang] + "</div>" +
        '<div class="ci-price">' + formatRM(CONFIG.pricePerUnit * grams / CONFIG.unitKg) + "</div>" +
        '<div class="ci-weight">' + formatWeight(grams) + "</div>";

      const controls = document.createElement("div");
      controls.className = "qty-controls";
      const minus = document.createElement("button");
      minus.className = "qty-btn";
      minus.textContent = "−";
      minus.setAttribute("aria-label", "-100 g");
      minus.addEventListener("click", () => changeQty(id, -1));
      const val = document.createElement("span");
      val.className = "qty-val";
      val.textContent = formatWeight(grams);
      const plus = document.createElement("button");
      plus.className = "qty-btn";
      plus.textContent = "+";
      plus.setAttribute("aria-label", "+100 g");
      plus.addEventListener("click", () => changeQty(id, 1));
      controls.appendChild(minus);
      controls.appendChild(val);
      controls.appendChild(plus);

      const remove = document.createElement("button");
      remove.className = "ci-remove";
      remove.textContent = TEXT[currentLang].removeItem;
      remove.addEventListener("click", () => { delete cart[id]; saveCart(); renderCart(); });

      row.appendChild(info);
      row.appendChild(controls);
      row.appendChild(remove);
      itemsBox.appendChild(row);
    });
  }

  $("cartTotal").textContent = formatRM(cartTotal());
  updateOrderButton();
}

function updateOrderButton() {
  const orderBtn = $("orderBtn");
  const note = $("cartNote");
  if (!orderBtn) return;
  const hasItems = cartCount() > 0;
  const dateVal = $("pickupDate") ? $("pickupDate").value : "";

  if (!hasItems) {
    orderBtn.hidden = true;
    note.hidden = true;
    return;
  }
  if (!dateVal) {
    orderBtn.hidden = true;
    note.hidden = false;
    note.classList.remove("ok");
    note.textContent = TEXT[currentLang].noDate;
    return;
  }
  orderBtn.hidden = false;
  note.hidden = true;
}

function buildWhatsAppLink() {
  // Mesej WhatsApp sentiasa dalam Bahasa Melayu
  const dateVal = $("pickupDate").value; // format YYYY-MM-DD
  const [y, m, d] = dateVal.split("-");
  const dateStr = d + "/" + m + "/" + y;
  const timeInput = $("pickupTime");
  const timeVal = timeInput && timeInput.value ? timeInput.value : "";
  const nameVal = $("custName").value.trim() || "-";

  let lines = "Assalamualaikum, saya " + nameVal + " nak order:\n";
  Object.entries(cart).forEach(([id, grams]) => {
    // kuantiti + berat, contoh: "Cili Padi Siam: 2 x 100 g (200 g)"
    const step = CONFIG.perGram;
    const qty = grams / step;
    const qtyStr = Number.isInteger(qty)
      ? qty + " x " + formatWeight(step)
      : "";
    lines += "- " + PRODUCT_NAMES[id].bm + ": " +
      (qtyStr ? qtyStr + " (" + formatWeight(grams) + ")" : formatWeight(grams)) +
      "\n";
  });
  lines += "Ambil: " + dateStr;
  if (timeVal) lines += " pukul " + timeVal;
  lines += "\n";
  lines += "Jumlah: " + formatRM(cartTotal());

  return "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(lines);
}

/* ---------- GALERI (halaman Tentang) ---------- */
function renderGallery() {
  const grid = $("galleryGrid");
  if (!grid) return;
  grid.innerHTML = "";
  const labels = ["imgSemai", "imgBerbuah", "imgAyahSiram", "imgAyahPetik", "imgCiliDipetik", "imgCiliBungkus"];
  CONFIG.photos.gallery.forEach((file, i) => {
    const item = document.createElement("div");
    item.className = "gallery-item";
    item.appendChild(makePhoto(file, labels[i] || "imgCiliDipetik", "ph-wrap"));
    grid.appendChild(item);
  });
}

/* ---------- GAMBAR HERO / CERITA ABAH ---------- */
function renderSinglePhotos() {
  const hero = $("heroPhoto");
  if (hero) {
    hero.innerHTML = "";
    hero.appendChild(makePhoto(CONFIG.photos.heroFarm, "heroImg", ""));
  }
  const dad = $("dadPhoto");
  if (dad) {
    dad.innerHTML = "";
    dad.appendChild(makePhoto(CONFIG.photos.dadStory, "imgAyahSiram", ""));
  }
}

/* ---------- ANIMASI SCROLL + BUTANG KE ATAS ---------- */
function initScrollFx() {
  // Bahagian utama muncul perlahan bila masuk skrin
  const secs = document.querySelectorAll("main section, .order-cta");
  secs.forEach(s => s.classList.add("reveal"));
  // Bahagian yang sudah berada dalam skrin semasa buka - terus papar
  secs.forEach(s => {
    if (s.getBoundingClientRect().top < window.innerHeight) {
      s.classList.add("visible");
    }
  });

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    secs.forEach(s => io.observe(s));
  } else {
    // Pelayan lama: terus papar tanpa animasi
    secs.forEach(s => s.classList.add("visible"));
  }

  // Butang ke atas - muncul selepas scroll jauh ke bawah
  const top = document.createElement("button");
  top.id = "toTop";
  top.textContent = "↑";
  top.setAttribute("aria-label", currentLang === "bm" ? "Kembali ke atas" : "Back to top");
  top.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  document.body.appendChild(top);
  window.addEventListener("scroll", () => {
    top.classList.toggle("show", window.scrollY > 500);
  }, { passive: true });
}

/* ---------- ULANGAN (INIT) ---------- */
function init() {
  applyLanguage();

  // Butang bahasa
  ["langBtnDesktop", "langBtnMobile"].forEach(id => {
    const b = $(id);
    if (b) b.addEventListener("click", toggleLang);
  });

  // Menu telefon
  const toggle = $("menuToggle");
  const mobileNav = $("mobileNav");
  if (toggle && mobileNav) {
    toggle.addEventListener("click", () => {
      const open = mobileNav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    mobileNav.querySelectorAll("a").forEach(a => {
      a.addEventListener("click", () => mobileNav.classList.remove("open"));
    });
  }

  // Carian
  const search = $("searchInput");
  if (search) {
    search.addEventListener("input", () => {
      searchText = search.value;
      renderProducts();
    });
  }

  // Kategori
  document.querySelectorAll(".cat-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".cat-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentCat = btn.getAttribute("data-cat");
      renderProducts();
    });
  });

  // Tarikh ambil - tarikh lepas tidak dibenarkan
  const dateInput = $("pickupDate");
  if (dateInput) {
    const today = new Date();
    const iso = today.getFullYear() + "-" +
      String(today.getMonth() + 1).padStart(2, "0") + "-" +
      String(today.getDate()).padStart(2, "0");
    dateInput.min = iso;
    dateInput.addEventListener("change", updateOrderButton);
  }
  const timeInput = $("pickupTime");
  if (timeInput) timeInput.addEventListener("change", updateOrderButton);
  const nameInput = $("custName");
  if (nameInput) nameInput.addEventListener("input", updateOrderButton);

  // Butang order
  const orderBtn = $("orderBtn");
  if (orderBtn) {
    orderBtn.addEventListener("click", () => {
      window.open(buildWhatsAppLink(), "_blank");
    });
  }

  // Pautan peta
  const mapsBtn = $("mapsBtn");
  if (mapsBtn) mapsBtn.href = CONFIG.mapsLink;
  const wazeBtn = $("wazeBtn");
  if (wazeBtn) wazeBtn.href = CONFIG.wazeLink;

  renderProducts();
  renderCart();
  renderGallery();
  renderSinglePhotos();
  initScrollFx();
}

document.addEventListener("DOMContentLoaded", init);
