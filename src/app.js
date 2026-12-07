let currentCat = "all";
let cart = [];

function cardTemplate(p) {
  return `
    <div class="card product-card">
      <div>
        <div class="product-img" style="background: ${p.bg}" onclick="openProduct(${p.id})">
          <span>${p.emoji}</span>
          <span class="product-cat">${p.catName}</span>
        </div>
        <div class="product-body">
          <div class="product-title" onclick="openProduct(${p.id})">${p.title}</div>
          <p>${p.specs}</p>
        </div>
      </div>
      <div class="product-footer">
        <span class="price">${p.price.toLocaleString()} ₽</span>
        <button class="btn btn-primary btn-sm" onclick="addToCart(${p.id})">+ В корзину</button>
      </div>
    </div>
  `;
}

function renderLists() {
  const homeEl = document.getElementById("home-products");
  if (homeEl && typeof productsData !== "undefined") {
    homeEl.innerHTML = productsData.map(cardTemplate).join("");
  }
  applyFilters();
}

function filterCatalog(cat, btn) {
  currentCat = cat;
  document.querySelectorAll("#page-catalog .tab-btn").forEach(b => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
  applyFilters();
}

function applyFilters() {
  const catEl = document.getElementById("catalog-products");
  if (!catEl || typeof productsData === "undefined") return;
  const list = currentCat === "all" ? productsData : productsData.filter(p => p.category === currentCat);
  catEl.innerHTML = list.map(cardTemplate).join("");
}

function openProduct(id) {
  if (typeof productsData === "undefined") return;
  const p = productsData.find(x => x.id === id) || productsData[0];
  const box = document.getElementById("product-detail-box");
  if (!box) return;

  box.innerHTML = `
    <div class="product-detail">
      <div class="detail-img" style="background: ${p.bg}">${p.emoji}</div>
      <div>
        <span class="tag">${p.catName}</span>
        <h1 style="font-size: 26px; margin-bottom: 10px;">${p.title}</h1>
        <div style="font-size: 26px; font-weight: 800; color: #818cf8;">${p.price.toLocaleString()} ₽</div>
        <div class="spec-box">
          <strong style="font-size: 11px; color: var(--muted); text-transform: uppercase;">Текстильные характеристики:</strong>
          <p style="margin-top: 5px; font-size: 14px;">${p.specs}</p>
        </div>
        <p style="color: #cbd5e1; margin-bottom: 25px;">${p.desc}</p>
        <button class="btn btn-primary btn-lg" onclick="addToCart(${p.id})">🛒 Добавить в корзину</button>
      </div>
    </div>
  `;
  showPage("product");
}

function switchEduTab(tab, btn) {
  document.querySelectorAll("#page-education .tab-btn").forEach(b => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
  ["patterns", "models", "articles"].forEach(id => {
    const el = document.getElementById("edu-" + id);
    if (el) el.classList.add("hidden");
  });
  const target = document.getElementById("edu-" + tab);
  if (target) target.classList.remove("hidden");
}

function addToCart(id) {
  if (typeof productsData === "undefined") return;
  const item = productsData.find(x => x.id === id);
  if (!item) return;
  const existing = cart.find(x => x.id === id);
  if (existing) existing.qty += 1;
  else cart.push({ ...item, qty: 1 });
  updateCartUI();
  notify(`Добавлено: ${item.title}`);
}

function removeFromCart(id) {
  cart = cart.filter(x => x.id !== id);
  updateCartUI();
}

function updateCartUI() {
  const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);
  const totalSum = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const countEl = document.getElementById("cart-count");
  const totalEl = document.getElementById("cart-total");
  const listEl = document.getElementById("cart-list");

  if (countEl) countEl.textContent = totalQty;
  if (totalEl) totalEl.textContent = totalSum.toLocaleString() + " ₽";
  if (listEl) {
    listEl.innerHTML = cart.length
      ? cart.map(i => `
          <div class="cart-item">
            <div>
              <div style="font-weight: 600; font-size: 14px;">${i.title}</div>
              <div class="muted-sm">${i.qty} шт. × ${i.price.toLocaleString()} ₽</div>
            </div>
            <button onclick="removeFromCart(${i.id})" style="background: none; color: #f87171; font-size: 16px;">✕</button>
          </div>
        `).join("")
      : `<p class="muted-sm" style="text-align: center; padding: 30px 0;">Корзина пуста</p>`;
  }
}

function toggleCart() {
  const modal = document.getElementById("cart-modal");
  if (modal) modal.classList.toggle("open");
}

function checkout() {
  if (!cart.length) return notify("Корзина пуста!");
  cart = [];
  updateCartUI();
  toggleCart();
  notify("Заказ успешно оформлен! (Демо-режим)");
}

function showPage(pageId) {
  document.querySelectorAll(".page-section").forEach(p => p.classList.remove("active"));
  const target = document.getElementById("page-" + pageId);
  if (target) target.classList.add("active");
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active-nav"));
  const nav = document.getElementById("nav-" + (pageId === "product" ? "catalog" : pageId));
  if (nav) nav.classList.add("active-nav");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function toggleAuthModal() {
  const modal = document.getElementById("auth-modal");
  if (modal) modal.classList.toggle("open");
}

function handleLogin(e) {
  e.preventDefault();
  const name = document.getElementById("login-user")?.value || "Студент";
  loginUser(name);
  toggleAuthModal();
  notify(`Добро пожаловать, ${name}!`);
}

function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById("reg-name")?.value || "Студент";
  loginUser(name);
  showPage("home");
  notify(`Аккаунт ${name} успешно создан!`);
}

function loginUser(name) {
  const guest = document.getElementById("guest-controls");
  const user = document.getElementById("user-controls");
  const greeting = document.getElementById("user-greeting");
  if (guest) guest.classList.add("hidden");
  if (user) user.classList.remove("hidden");
  if (greeting) greeting.textContent = `👤 ${name}`;
}

function logout() {
  const guest = document.getElementById("guest-controls");
  const user = document.getElementById("user-controls");
  if (guest) guest.classList.remove("hidden");
  if (user) user.classList.add("hidden");
  notify("Вы вышли из аккаунта");
}

function notify(text) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = text;
  t.style.display = "block";
  setTimeout(() => { t.style.display = "none"; }, 3000);
}

document.addEventListener("DOMContentLoaded", () => {
  renderLists();
  updateCartUI();
});
