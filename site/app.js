document.documentElement.classList.add("js");

const products = [
  { id: "xt-01", name: "Relaxed Tee", type: "top", gender: "unisex", category: "t-shirts", note: "T-SHIRT · DEMO LOOK", price: 420000, sizes: ["S", "M", "L", "XL"], colors: [{ name: "Ink", hex: "#191a18" }, { name: "Chalk", hex: "#e5e0d6" }, { name: "Stone", hex: "#77746c" }], art: "tee", description: "Một dáng tee demo để phối cùng nhịp thường ngày. Tên mẫu, màu và giá chỉ minh họa." },
  { id: "xt-02", name: "Boxy Studio Shirt", type: "top", gender: "unisex", category: "waffle", note: "WAFFLE SHIRT · DEMO LOOK", price: 590000, sizes: ["S", "M", "L", "XL"], colors: [{ name: "Cloud", hex: "#dedbd2" }, { name: "Ink", hex: "#222321" }, { name: "Dust", hex: "#a38e81" }], art: "shirt", description: "Một sơ mi phom hộp trong catalog mẫu. Thông tin sản phẩm thật sẽ được cập nhật sau." },
  { id: "xt-03", name: "Wide Routine Trouser", type: "bottom", gender: "unisex", category: "pants", note: "PANTS · DEMO LOOK", price: 720000, sizes: ["S", "M", "L", "XL"], colors: [{ name: "Graphite", hex: "#42433f" }, { name: "Moss", hex: "#74766c" }, { name: "Ink", hex: "#191a18" }], art: "trouser", description: "Minh họa quần ống rộng cho bản demo. Chưa có bảng size hoặc chất liệu thật." },
  { id: "xt-04", name: "After Hours Hoodie", type: "top", gender: "unisex", category: "hoodies", note: "HOODIE · DEMO LOOK", price: 890000, sizes: ["S", "M", "L", "XL"], colors: [{ name: "Night", hex: "#242624" }, { name: "Ash", hex: "#a7a39a" }, { name: "Bordeaux", hex: "#603d3e" }], art: "hoodie", description: "Một hoodie demo để thử chức năng chọn size và giỏ hàng. Tên và giá chưa phải catalog bán thật." },
  { id: "xt-05", name: "Straight Denim Jean", type: "bottom", gender: "unisex", category: "denim", note: "DENIM · DEMO LOOK", price: 790000, sizes: ["S", "M", "L", "XL"], colors: [{ name: "Washed Blue", hex: "#657887" }, { name: "Ink", hex: "#242a31" }], art: "trouser", description: "Minh họa denim cho bộ lọc catalog demo. Màu, chất liệu, tên và giá chưa phải thông tin sản phẩm thật." },
];

const lookbookItems = [
  { src: "assets/lookbook/scene-01.svg", alt: "Minh họa look streetwear trong không gian bê tông", title: "THE CITY / AFTER SIX" },
  { src: "assets/lookbook/scene-02.svg", alt: "Minh họa áo khoác layer trên nền studio tối", title: "SOFT / STRUCTURE" },
  { src: "assets/lookbook/scene-03.svg", alt: "Minh họa trang phục tối giản trên nền đỏ gạch", title: "OFF / ROUTINE" },
  { src: "assets/lookbook/scene-04.svg", alt: "Minh họa hai outfit thường ngày trên phố", title: "SAME / STREET" },
];

const formatPrice = (amount) => new Intl.NumberFormat("vi-VN").format(amount) + " ₫";
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);

function garmentSvg(product, view = "front", compact = false) {
  const back = view === "back";
  const art = product.art;
  const color = "var(--garment-color, " + product.colors[0].hex + ")";
  const common = `fill="${color}" stroke="#111210" stroke-width="5" stroke-linejoin="round"`;
  let shape = "";
  if (art === "tee") {
    shape = back
      ? `<path d="M160 121 93 151 35 224l69 48 45-49v240h206V223l44 49 69-48-58-73-67-31c-20 49-49 73-91 73s-72-24-92-72Z" ${common}/><path d="M160 121c20 49 50 73 92 73s71-24 91-73M148 238v208m230-208v208" fill="none" stroke="#f7f4ec" stroke-opacity=".3" stroke-width="5"/>`
      : `<path d="M160 121 93 151 35 224l69 48 45-49v240h206V223l44 49 69-48-58-73-67-31c-20 49-49 73-91 73s-72-24-92-72Z" ${common}/><path d="M160 121c20 49 50 73 92 73s71-24 91-73m-209 141v193m230-193v193" fill="none" stroke="#eee9dd" stroke-opacity=".43" stroke-width="5"/><path d="m228 267 26 27m0-27-26 27m39-24h23m-11 0v31" stroke="#c6ca88" stroke-width="5" stroke-linecap="round"/>`;
  } else if (art === "shirt") {
    shape = back
      ? `<path d="M155 118 89 146l-56 78 70 48 46-44v235h207V228l45 44 70-48-56-78-65-28c-20 48-48 72-98 72s-78-24-97-72Z" ${common}/><path d="M155 118c19 48 47 72 97 72s78-24 97-72l-31-16-66 71-67-71z" fill="#9d9a91" stroke="#151614" stroke-width="4"/><path d="M148 256v189m211-189v189" stroke="#f5f0e7" stroke-opacity=".3" stroke-width="5"/>`
      : `<path d="M155 118 89 146l-56 78 70 48 46-44v235h207V228l45 44 70-48-56-78-65-28c-20 48-48 72-98 72s-78-24-97-72Z" ${common}/><path d="m155 118 57 58-28 70 68 61 68-61-28-70 57-58c-20 48-48 72-97 72s-78-24-97-72Z" fill="#d3cabc" stroke="#161715" stroke-width="4"/><path d="M252 251v210m-8-183h17m-17 31h17m-17 31h17m-17 31h17m-17 31h17" fill="none" stroke="#151614" stroke-width="5"/><path d="M142 303h49v42h-49zm170 0h49v42h-49z" fill="none" stroke="#151614" stroke-width="4"/>`;
  } else if (art === "trouser") {
    shape = back
      ? `<path d="M139 89h229l-7 157 67 291-115 22-52-222-51 222-119-22 70-291z" ${common}/><path d="M139 102h229m-107 16v195m-80-67 81 37m26-37-26 37m77-37-77 37" fill="none" stroke="#e9e4db" stroke-opacity=".4" stroke-width="5"/>`
      : `<path d="M139 89h229l-7 157 67 291-115 22-52-222-51 222-119-22 70-291z" ${common}/><path d="M139 104h229m-109 1v195m-70-215h219v52H189zm-26 100h62v82h-62zm163 0h62v82h-62z" fill="none" stroke="#d6d0c4" stroke-opacity=".65" stroke-width="5"/><circle cx="254" cy="129" r="5" fill="#ddd6c9"/>`;
  } else {
    shape = back
      ? `<path d="m158 160 44-68h101l44 68 86 49-40 86-35-18v230H145V277l-35 18-40-86z" ${common}/><path d="M202 98q51-48 101 0l-13 90h-76z" fill="#77746c" stroke="#121312" stroke-width="5"/><path d="M145 255v200m253-200v200" fill="none" stroke="#efeadf" stroke-opacity=".28" stroke-width="5"/>`
      : `<path d="m158 160 44-68h101l44 68 86 49-40 86-35-18v230H145V277l-35 18-40-86z" ${common}/><path d="M202 98q51-48 101 0l-13 90h-76z" fill="#77746c" stroke="#121312" stroke-width="5"/><path d="m228 185-6 59m32-59 7 59m-128 15 35 14m255-14-35 14" fill="none" stroke="#ded8cd" stroke-width="5"/><path d="M184 314h172v54H184z" fill="#111210" fill-opacity=".23" stroke="#111210" stroke-width="4"/><path d="M145 440h253" stroke="#ded8cd" stroke-opacity=".28" stroke-width="5"/>`;
  }
  return `<svg class="product-svg product-svg-${view}${compact ? " product-svg-compact" : ""}" viewBox="0 0 540 620" role="img" aria-label="Minh họa ${escapeHtml(product.name)} ${back ? "mặt sau" : "mặt trước"}, sản phẩm demo"><ellipse cx="266" cy="540" rx="175" ry="24" fill="#171816" opacity=".12"/><g>${shape}</g><text x="30" y="44" fill="#171816" font-family="Arial,sans-serif" font-size="12" letter-spacing="3">XT — ${product.id.slice(-2).toUpperCase()} / ${back ? "B" : "A"}</text></svg>`;
}

function renderProducts(list = products) {
  const grid = document.querySelector("#product-grid");
  if (!grid) return;
  grid.innerHTML = list.map((product, index) => `
    <article class="product-card" data-product-id="${product.id}" style="--card-index:${index}">
      <div class="product-visual" style="--art-bg:${product.id === "xt-01" ? "#dfdfd8" : product.id === "xt-02" ? "#ded5ca" : product.id === "xt-03" ? "#d5d4ce" : "#c9c4c0"};--garment-color:${product.colors[0].hex}">
        <span class="sample-tag">SAMPLE / NOT FOR SALE</span>
        <span class="product-number">XT—${product.id.slice(-2).toUpperCase()}</span>
        <div class="product-illustration">${garmentSvg(product, "front")}${garmentSvg(product, "back")}</div>
        <button class="quick-view-trigger" type="button" data-open-product="${product.id}" aria-label="Xem nhanh ${escapeHtml(product.name)}">XEM NHANH <span aria-hidden="true">↗</span></button>
      </div>
      <div class="product-meta">
        <div><p class="product-kicker">${product.note}</p><h3>${product.name}</h3></div>
        <p class="product-price">${formatPrice(product.price)}<span>DEMO</span></p>
      </div>
      <div class="product-lower"><div class="swatch-list" role="group" aria-label="Màu minh họa của ${escapeHtml(product.name)}">${product.colors.map((color, i) => `<button class="swatch${i === 0 ? " is-selected" : ""}" type="button" style="--swatch:${color.hex}" data-product-swatch="${product.id}" data-color="${color.hex}" data-color-name="${color.name}" aria-label="Màu ${color.name}" aria-pressed="${i === 0}"></button>`).join("")}</div><span>CHỌN SIZE TRONG XEM NHANH</span></div>
    </article>`).join("");
}

renderProducts();

const grid = document.querySelector("#product-grid");
const filterButtons = [...document.querySelectorAll("[data-filter]")];
const filterStatus = document.querySelector("#filter-status");
let currentFilter = "all";
function applyFilter(filter) {
  currentFilter = filter;
  const visible = products.filter((product) => filter === "all" || product.category === filter);
  renderProducts(visible);
  filterButtons.forEach((button) => {
    const active = button.dataset.filter === filter;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
    const count = button.querySelector("span");
    if (count) count.textContent = String(filter === "all" ? products.length : products.filter((product) => product.category === button.dataset.filter).length).padStart(2, "0");
  });
  if (filterStatus) filterStatus.textContent = `Đang hiển thị ${visible.length} sản phẩm demo.`;
}
filterButtons.forEach((button) => button.addEventListener("click", () => applyFilter(button.dataset.filter)));

const overlay = document.querySelector("#overlay");
const cartDrawer = document.querySelector("#cart-drawer");
const panels = [...document.querySelectorAll(".dialog-panel, .cart-drawer")];
let activePanel = null;
let lastFocus = null;
let selectedProduct = null;
let selectedSize = "";
let selectedColor = null;
let selectedLook = 0;
function openPanel(panel) {
  if (!panel) return;
  if (!activePanel) lastFocus = document.activeElement;
  panels.forEach((item) => { item.hidden = true; item.classList.remove("is-visible"); });
  activePanel = panel;
  panel.hidden = false;
  overlay.hidden = false;
  overlay.classList.remove("is-visible");
  document.body.classList.add("panel-open");
  document.body.classList.toggle("account-open", panel.id === "account-panel");
  requestAnimationFrame(() => {
    if (activePanel !== panel) return;
    panel.classList.add("is-visible");
    overlay.classList.add("is-visible");
    const first = panel.querySelector("input,button:not([disabled]),a[href],[tabindex='0']");
    first?.focus({ preventScroll: true });
  });
}
function closePanel() {
  if (!activePanel) return;
  const closingPanel = activePanel;
  closingPanel.classList.remove("is-visible");
  overlay.classList.remove("is-visible");
  document.body.classList.remove("panel-open");
  activePanel = null;
  if (lastFocus?.isConnected) lastFocus.focus({ preventScroll: true });
  window.setTimeout(() => {
    if (activePanel !== closingPanel) closingPanel.hidden = true;
    if (!activePanel) { overlay.hidden = true; document.body.classList.remove("account-open"); }
  }, 520);
}
overlay.addEventListener("click", closePanel);
document.querySelectorAll("[data-close]").forEach((button) => button.addEventListener("click", closePanel));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closePanel();
    closeMenu();
  }
  if (event.key === "Tab" && activePanel) {
    const focusable = [...activePanel.querySelectorAll("a[href],button:not([disabled]),input:not([disabled]),[tabindex='0']")].filter((element) => element.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0]; const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
});

const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector("#main-nav");
function closeMenu() {
  if (!menuToggle || !mainNav) return;
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Mở menu");
  mainNav.classList.remove("is-open");
  document.body.classList.remove("menu-open");
}
menuToggle?.addEventListener("click", () => {
  const willOpen = menuToggle.getAttribute("aria-expanded") !== "true";
  menuToggle.setAttribute("aria-expanded", String(willOpen));
  menuToggle.setAttribute("aria-label", willOpen ? "Đóng menu" : "Mở menu");
  mainNav.classList.toggle("is-open", willOpen);
  document.body.classList.toggle("menu-open", willOpen);
});
mainNav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

const bag = readBag();
function readBag() {
  try { const parsed = JSON.parse(localStorage.getItem("xt-demo-bag") || "[]"); return Array.isArray(parsed) ? parsed : []; }
  catch { return []; }
}
function saveBag() {
  try { localStorage.setItem("xt-demo-bag", JSON.stringify(bag)); } catch { /* private browsing may block storage */ }
}
function productById(id) { return products.find((item) => item.id === id); }
function updateBag() {
  const itemCount = bag.reduce((sum, item) => sum + item.qty, 0);
  document.querySelector("#cart-count").textContent = String(itemCount);
  document.querySelector(".cart-trigger")?.setAttribute("aria-label", `Mở giỏ hàng, ${itemCount} sản phẩm`);
  document.querySelector(".nav-cart-trigger")?.setAttribute("aria-label", `Mở giỏ hàng, ${itemCount} sản phẩm`);
  document.querySelector("#nav-cart-count").textContent = String(itemCount);
  document.querySelector("#drawer-count").textContent = `(${itemCount})`;
  const empty = document.querySelector("#cart-empty");
  const foot = document.querySelector("#drawer-foot");
  const list = document.querySelector("#cart-items");
  empty.hidden = itemCount > 0;
  foot.hidden = itemCount === 0;
  list.innerHTML = bag.map((item, index) => {
    const product = productById(item.id);
    if (!product) return "";
    return `<article class="cart-line"><div class="cart-thumb" style="--garment-color:${item.color}">${garmentSvg(product, "front", true)}</div><div class="cart-line-info"><p class="product-kicker">${product.note}</p><h3>${product.name}</h3><p>SIZE ${item.size} · MÀU ${escapeHtml(item.colorName)}</p><strong>${formatPrice(product.price)} <small>DEMO</small></strong><div class="quantity-control"><button type="button" data-qty="-1" data-index="${index}" aria-label="Giảm số lượng">−</button><span>${item.qty}</span><button type="button" data-qty="1" data-index="${index}" aria-label="Tăng số lượng">+</button><button type="button" class="remove-line" data-remove="${index}">XÓA</button></div></div></article>`;
  }).join("");
  const total = bag.reduce((sum, item) => sum + (productById(item.id)?.price || 0) * item.qty, 0);
  document.querySelector("#cart-total").textContent = formatPrice(total);
}
function addToBag() {
  const status = document.querySelector("#size-status");
  if (!selectedSize) { status.textContent = "Hãy chọn size để thêm sản phẩm demo."; status.classList.add("is-error"); document.querySelector("#size-options button")?.focus(); return; }
  const key = `${selectedProduct.id}|${selectedSize}|${selectedColor.name}`;
  const existing = bag.find((item) => item.key === key);
  if (existing) existing.qty += 1;
  else bag.push({ key, id: selectedProduct.id, size: selectedSize, qty: 1, color: selectedColor.hex, colorName: selectedColor.name });
  saveBag(); updateBag(); closePanel(); openPanel(cartDrawer);
}
function openQuickView(id) {
  selectedProduct = productById(id);
  if (!selectedProduct) return;
  selectedSize = "";
  selectedColor = selectedProduct.colors[0];
  document.querySelector("#quickview-kicker").textContent = `${selectedProduct.note} / XT ${selectedProduct.id.slice(-2).toUpperCase()}`;
  document.querySelector("#quickview-title").textContent = selectedProduct.name;
  document.querySelector("#quickview-price").innerHTML = `${formatPrice(selectedProduct.price)} <span>GIÁ MẪU</span>`;
  document.querySelector("#quickview-description").textContent = selectedProduct.description;
  const media = document.querySelector("#quickview-media");
  media.style.setProperty("--art-bg", selectedProduct.id === "xt-01" ? "#dfdfd8" : selectedProduct.id === "xt-02" ? "#ded5ca" : selectedProduct.id === "xt-03" ? "#d5d4ce" : "#c9c4c0");
  media.style.setProperty("--garment-color", selectedColor.hex);
  media.innerHTML = `<span class="sample-tag">SAMPLE / NOT FOR SALE</span><div class="product-illustration">${garmentSvg(selectedProduct, "front")}${garmentSvg(selectedProduct, "back")}</div>`;
  const colors = document.querySelector("#quickview-colors");
  if (colors) colors.remove();
  const sizeOptions = document.querySelector("#size-options");
  sizeOptions.innerHTML = selectedProduct.sizes.map((size) => `<button type="button" data-size="${size}" aria-pressed="false">${size}</button>`).join("");
  const colorPicker = document.createElement("div");
  colorPicker.id = "quickview-colors"; colorPicker.className = "quickview-colors"; colorPicker.setAttribute("role", "group"); colorPicker.setAttribute("aria-label", "Chọn màu minh họa");
  colorPicker.innerHTML = `<span>MÀU / ${selectedColor.name}</span><div>${selectedProduct.colors.map((color, i) => `<button class="swatch${i === 0 ? " is-selected" : ""}" type="button" style="--swatch:${color.hex}" data-qv-color="${i}" aria-label="Màu ${color.name}" aria-pressed="${i === 0}"></button>`).join("")}</div>`;
  sizeOptions.insertAdjacentElement("beforebegin", colorPicker);
  document.querySelector("#size-status").textContent = "Màu và size đang minh họa.";
  document.querySelector("#size-status").classList.remove("is-error");
  openPanel(document.querySelector("#quickview-panel"));
}
document.querySelector("#add-to-bag").addEventListener("click", addToBag);

grid.addEventListener("click", (event) => {
  const quick = event.target.closest("[data-open-product]");
  if (quick) openQuickView(quick.dataset.openProduct);
  const swatch = event.target.closest("[data-product-swatch]");
  if (swatch) {
    const card = swatch.closest(".product-card");
    card.querySelectorAll(".swatch").forEach((item) => { item.classList.toggle("is-selected", item === swatch); item.setAttribute("aria-pressed", String(item === swatch)); });
    card.querySelector(".product-visual").style.setProperty("--garment-color", swatch.dataset.color);
  }
});
document.querySelector("#size-options").addEventListener("click", (event) => {
  const button = event.target.closest("[data-size]");
  if (!button) return;
  selectedSize = button.dataset.size;
  document.querySelectorAll("#size-options [data-size]").forEach((item) => { item.classList.toggle("is-selected", item === button); item.setAttribute("aria-pressed", String(item === button)); });
  const status = document.querySelector("#size-status"); status.textContent = `Đã chọn size ${selectedSize} (demo).`; status.classList.remove("is-error");
});
document.querySelector("#quickview-panel").addEventListener("click", (event) => {
  const colorButton = event.target.closest("[data-qv-color]");
  if (!colorButton || !selectedProduct) return;
  selectedColor = selectedProduct.colors[Number(colorButton.dataset.qvColor)];
  document.querySelectorAll("[data-qv-color]").forEach((item) => { item.classList.toggle("is-selected", item === colorButton); item.setAttribute("aria-pressed", String(item === colorButton)); });
  document.querySelector("#quickview-colors > span").textContent = `MÀU / ${selectedColor.name}`;
  document.querySelector("#quickview-media").style.setProperty("--garment-color", selectedColor.hex);
});

document.querySelector("#cart-items").addEventListener("click", (event) => {
  const quantity = event.target.closest("[data-qty]");
  const remove = event.target.closest("[data-remove]");
  if (quantity) {
    const item = bag[Number(quantity.dataset.index)];
    if (item) { item.qty += Number(quantity.dataset.qty); if (item.qty <= 0) bag.splice(Number(quantity.dataset.index), 1); }
  }
  if (remove) bag.splice(Number(remove.dataset.remove), 1);
  saveBag(); updateBag();
});
updateBag();

const orderPanel = document.querySelector("#order-panel");
const orderForm = document.querySelector("#order-form");
const orderPhone = document.querySelector("#order-phone");
const orderPhoneError = document.querySelector("#order-phone-error");
const orderStatus = document.querySelector("#order-status");
const orderMessageFallback = document.querySelector("#order-message-fallback");

function renderOrderSummary() {
  const summary = document.querySelector("#order-summary");
  const lines = bag.map((item) => {
    const product = productById(item.id);
    if (!product) return "";
    return `<li><span>${escapeHtml(product.name)} · ${escapeHtml(item.colorName)} · ${escapeHtml(item.size)} × ${item.qty}</span><strong>${formatPrice(product.price * item.qty)}</strong></li>`;
  }).filter(Boolean);
  const total = bag.reduce((sum, item) => sum + (productById(item.id)?.price || 0) * item.qty, 0);
  summary.innerHTML = `<p class="eyebrow">SẢN PHẨM ĐANG CHỌN · GIÁ DEMO</p><ul>${lines.join("")}</ul><p class="order-summary-total"><span>Tổng tham khảo</span><strong>${formatPrice(total)}</strong></p>`;
}

document.querySelector("#begin-order").addEventListener("click", () => {
  if (!bag.length) return;
  orderForm.reset();
  orderPhone.setAttribute("aria-invalid", "false");
  orderPhoneError.hidden = true;
  orderStatus.textContent = "";
  orderMessageFallback.value = "";
  orderMessageFallback.hidden = true;
  renderOrderSummary();
  openPanel(orderPanel);
});

function validateOrderPhone(showError = false) {
  const clean = orderPhone.value.replace(/[\s-]/g, "");
  if (clean !== orderPhone.value) orderPhone.value = clean;
  const valid = isValidVietnamesePhone(clean);
  orderPhone.setAttribute("aria-invalid", String(showError && !valid));
  orderPhoneError.hidden = !showError || valid;
  return valid;
}

orderPhone.addEventListener("input", () => {
  if (orderPhone.value.trim()) validateOrderPhone(true);
  else { orderPhone.setAttribute("aria-invalid", "false"); orderPhoneError.hidden = true; }
});

orderForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!orderForm.checkValidity()) { orderForm.reportValidity(); return; }
  if (!validateOrderPhone(true)) { orderPhone.focus(); return; }

  const lines = bag.map((item) => {
    const product = productById(item.id);
    if (!product) return "";
    return `- ${product.name} / ${item.colorName} / size ${item.size} × ${item.qty} — ${formatPrice(product.price * item.qty)} (giá minh họa)`;
  }).filter(Boolean);
  const phone = toNationalPhone(orderPhone.value.replace(/[\s-]/g, ""));
  const payment = document.querySelector("#order-payment").value;
  const note = document.querySelector("#order-note").value.trim();
  const message = [
    "XUAN TIN — YÊU CẦU TƯ VẤN ĐẶT HÀNG",
    `Họ tên: ${document.querySelector("#order-name").value.trim()}`,
    `Số điện thoại: ${phone}`,
    `Địa chỉ nhận hàng: ${document.querySelector("#order-address").value.trim()}`,
    `Thanh toán mong muốn: ${payment} (shop xác nhận qua Zalo)`,
    "Sản phẩm tham khảo:",
    ...lines,
    `Tổng tham khảo (giá demo): ${document.querySelector("#cart-total").textContent}`,
    note ? `Ghi chú: ${note}` : "",
    "Nhờ shop xác nhận sản phẩm còn hàng, giá thật, phí giao hàng và thanh toán COD/chuyển khoản trước khi chốt. Tin nhắn này chưa phải đơn mua đã xác nhận.",
  ].filter(Boolean).join("\n");

  window.open("https://zalo.me/0981959963", "_blank", "noopener,noreferrer");
  try {
    await navigator.clipboard.writeText(message);
    orderStatus.textContent = "Đã sao chép tin nhắn và mở Zalo. Hãy dán nội dung để gửi; shop sẽ xác nhận chi tiết trước khi chốt.";
  } catch {
    orderMessageFallback.value = message;
    orderMessageFallback.hidden = false;
    orderMessageFallback.focus();
    orderMessageFallback.select();
    orderStatus.textContent = "Không thể tự sao chép. Hãy sao chép nội dung trong khung bên dưới rồi dán vào Zalo.";
  }
});

const accountPanel = document.querySelector("#account-panel");
const accountSteps = [...accountPanel.querySelectorAll(".account-step")];
const phoneForm = document.querySelector("#phone-login-form");
const phoneInput = document.querySelector("#login-phone");
const phoneField = document.querySelector("#phone-field");
const phoneError = document.querySelector("#phone-error");
const phoneContinue = document.querySelector("#phone-continue");
const otpForm = document.querySelector("#otp-form");
const otpInput = document.querySelector("#login-otp");
const otpField = document.querySelector("#otp-field");
const otpError = document.querySelector("#otp-error");
const otpContinue = document.querySelector("#otp-continue");
const authProviderNote = document.querySelector("#auth-provider-note");
let pendingPhone = "";
let accountPhone = "";
let phoneTouched = false;
const vietnameseMobilePattern = /^(?:\+84|84|0)(?:3[2-9]|5[25689]|7[06-9]|8[1-9]|9[0-46-9])\d{7}$/;

function getPhoneValue() {
  const clean = phoneInput.value.replace(/[\s-]/g, "");
  if (clean !== phoneInput.value) phoneInput.value = clean;
  return clean;
}
function isValidVietnamesePhone(value) { return vietnameseMobilePattern.test(value); }
function toNationalPhone(value) {
  if (value.startsWith("+84")) return `0${value.slice(3)}`;
  if (value.startsWith("84")) return `0${value.slice(2)}`;
  return value;
}
function maskPhone(value) { return value.replace(/^(\d{3})\d{4}(\d{3})$/, "$1****$2"); }
function showAccountStep(stepId) {
  accountSteps.forEach((step) => { step.hidden = step.id !== stepId; step.classList.remove("is-entering"); });
  const activeStep = accountSteps.find((step) => step.id === stepId);
  if (activeStep) requestAnimationFrame(() => {
    if (activeStep.hidden) return;
    activeStep.classList.add("is-entering");
    activeStep.addEventListener("animationend", () => activeStep.classList.remove("is-entering"), { once: true });
  });
}
function updateAccountHeader() {
  const label = accountPhone ? maskPhone(accountPhone).replace("****", " ••• ") : "ACCOUNT";
  document.querySelectorAll("[data-account-label]").forEach((element) => { element.textContent = label; });
  document.querySelectorAll("[data-open='account']").forEach((button) => {
    button.setAttribute("aria-label", accountPhone ? `Tài khoản ${label}` : "Đăng nhập");
  });
}
function updatePhoneValidation() {
  const value = getPhoneValue();
  const valid = isValidVietnamesePhone(value);
  const showError = phoneTouched && !valid;
  phoneContinue.disabled = !valid;
  phoneField.classList.toggle("is-invalid", showError);
  phoneInput.setAttribute("aria-invalid", String(showError));
  phoneError.hidden = !showError;
  return valid;
}
function resetPhoneError() {
  phoneTouched = false;
  phoneField.classList.remove("is-invalid");
  phoneInput.setAttribute("aria-invalid", "false");
  phoneError.hidden = true;
  updatePhoneValidation();
}
document.querySelectorAll("[data-provider-demo]").forEach((button) => button.addEventListener("click", () => {
  authProviderNote.hidden = false;
}));
phoneInput.addEventListener("input", () => {
  const value = getPhoneValue();
  if (value.length >= 3) phoneTouched = true;
  updatePhoneValidation();
});
phoneInput.addEventListener("blur", () => { phoneTouched = true; updatePhoneValidation(); });
phoneForm.addEventListener("submit", (event) => {
  event.preventDefault();
  phoneTouched = true;
  if (!updatePhoneValidation()) { phoneInput.focus(); return; }
  pendingPhone = toNationalPhone(getPhoneValue());
  document.querySelector("#otp-destination").textContent = maskPhone(pendingPhone);
  otpInput.value = "";
  otpContinue.disabled = true;
  otpError.hidden = true;
  otpInput.setAttribute("aria-invalid", "false");
  otpField.classList.remove("is-invalid");
  showAccountStep("account-otp-step");
  requestAnimationFrame(() => otpInput.focus({ preventScroll: true }));
});
otpInput.addEventListener("input", () => {
  const digits = otpInput.value.replace(/\D/g, "").slice(0, 6);
  if (digits !== otpInput.value) otpInput.value = digits;
  otpContinue.disabled = digits.length !== 6;
  otpError.hidden = true;
  otpField.classList.remove("is-invalid");
  otpInput.setAttribute("aria-invalid", "false");
});
otpForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (otpInput.value !== "123456") {
    otpError.hidden = false;
    otpField.classList.add("is-invalid");
    otpInput.setAttribute("aria-invalid", "true");
    otpInput.focus();
    return;
  }
  accountPhone = pendingPhone;
  document.querySelector("#account-phone-display").textContent = accountPhone;
  updateAccountHeader();
  showAccountStep("account-logged-step");
});
document.querySelector("#change-phone").addEventListener("click", () => {
  pendingPhone = "";
  resetPhoneError();
  showAccountStep("account-login-step");
  requestAnimationFrame(() => phoneInput.focus({ preventScroll: true }));
});
document.querySelector("#account-logout").addEventListener("click", () => {
  accountPhone = "";
  pendingPhone = "";
  phoneInput.value = "";
  resetPhoneError();
  updateAccountHeader();
  showAccountStep("account-login-step");
  requestAnimationFrame(() => phoneInput.focus({ preventScroll: true }));
});
updateAccountHeader();

document.querySelectorAll("[data-open]").forEach((button) => button.addEventListener("click", () => {
  const kind = button.dataset.open;
  if (kind === "cart") { updateBag(); openPanel(cartDrawer); }
  if (kind === "search") openPanel(document.querySelector("#search-panel"));
  if (kind === "account") {
    closeMenu();
    authProviderNote.hidden = true;
    showAccountStep(accountPhone ? "account-logged-step" : (pendingPhone ? "account-otp-step" : "account-login-step"));
    openPanel(accountPanel);
  }
}));
document.querySelector("#search-input").addEventListener("input", (event) => {
  const query = event.target.value.trim().toLocaleLowerCase("vi");
  const results = document.querySelector("#search-results");
  if (!query) { results.innerHTML = `<p class="search-hint">GÕ TÊN MẪU HOẶC LOẠI SẢN PHẨM.</p>`; return; }
  const matches = products.filter((item) => `${item.name} ${item.note} ${item.type}`.toLocaleLowerCase("vi").includes(query));
  results.innerHTML = matches.length ? matches.map((item) => `<button class="search-result" type="button" data-search-product="${item.id}"><span>${item.note}</span><strong>${item.name}</strong><i>${formatPrice(item.price)} · DEMO ↗</i></button>`).join("") : `<p class="search-hint">Chưa có mẫu nào khớp. Hãy thử “áo” hoặc “quần”.</p>`;
});
document.querySelector("#search-results").addEventListener("click", (event) => {
  const result = event.target.closest("[data-search-product]");
  if (!result) return;
  closePanel(); openQuickView(result.dataset.searchProduct);
});
document.querySelector("#search-panel").addEventListener("transitionend", (event) => { if (event.target.id === "search-panel" && !event.target.hidden) document.querySelector("#search-input").focus({ preventScroll: true }); });

const rail = document.querySelector("#lookbook-rail");
const railPosition = document.querySelector("#rail-position");
const railCards = () => [...rail.querySelectorAll(".look-card")];
const originalRailCards = railCards();
function makeLoopCopy(card, direction) {
  const copy = card.cloneNode(true);
  copy.dataset.loopCopy = direction;
  copy.tabIndex = -1;
  copy.setAttribute("aria-hidden", "true");
  return copy;
}
const leadingRailCopies = Array.from({ length: 3 }, (_, set) => originalRailCards.map((card) => makeLoopCopy(card, `leading-${set}`))).flat();
const trailingRailCopies = Array.from({ length: 3 }, (_, set) => originalRailCards.map((card) => makeLoopCopy(card, `trailing-${set}`))).flat();
const leadingRailFragment = document.createDocumentFragment();
const trailingRailFragment = document.createDocumentFragment();
leadingRailCopies.forEach((card) => leadingRailFragment.append(card));
trailingRailCopies.forEach((card) => trailingRailFragment.append(card));
rail.prepend(leadingRailFragment);
rail.append(trailingRailFragment);
let railLoopStart = 0;
let railLoopCycle = 0;
let currentRailIndex = 0;
let wheelTarget = 0;
function railSnapStart() {
  return rail.getBoundingClientRect().left + (parseFloat(getComputedStyle(rail).paddingLeft) || 0);
}
function railTargetFor(card) {
  return rail.scrollLeft + card.getBoundingClientRect().left - railSnapStart();
}
function recenterRailOnOriginal(index = currentRailIndex) {
  if (!rail.getClientRects().length || !originalRailCards.length) return;
  const safeIndex = Math.max(0, Math.min(originalRailCards.length - 1, index));
  const realCard = originalRailCards[safeIndex];
  const cycle = railTargetFor(trailingRailCopies[0]) - railTargetFor(originalRailCards[0]);
  if (cycle <= 0) return;
  const target = railTargetFor(realCard);
  railLoopCycle = cycle;
  railLoopStart = target;
  rail.scrollLeft = target;
  wheelTarget = target;
}
recenterRailOnOriginal(0);
function updateRailPosition() {
  const cards = railCards();
  if (!cards.length) return;
  const nearest = cards.reduce((best, card, index) => {
    const distance = Math.abs(card.getBoundingClientRect().left - railSnapStart());
    return distance < best.distance ? { index, distance } : best;
  }, { index: 0, distance: Infinity });
  currentRailIndex = Number(cards[nearest.index].dataset.look) || 0;
  railPosition.innerHTML = `${String(currentRailIndex + 1).padStart(2, "0")} <i>/</i> ${String(originalRailCards.length).padStart(2, "0")}`;
}
let railIndicatorFrame = 0;
rail.addEventListener("scroll", () => {
  normalizeRailPosition();
  if (railIndicatorFrame) return;
  railIndicatorFrame = requestAnimationFrame(() => { railIndicatorFrame = 0; updateRailPosition(); });
}, { passive: true });
updateRailPosition();

const prefersReducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let dragState = null;
let inertiaFrame = 0;
let wheelFrame = 0;
wheelTarget = rail.scrollLeft;
let suppressDraggedClick = false;

window.addEventListener("resize", () => {
  const index = currentRailIndex;
  requestAnimationFrame(() => recenterRailOnOriginal(index));
});

function stopRailInertia() {
  if (inertiaFrame) cancelAnimationFrame(inertiaFrame);
  inertiaFrame = 0;
  rail.classList.remove("is-inertial");
}

function stopRailWheelMotion() {
  if (wheelFrame) cancelAnimationFrame(wheelFrame);
  wheelFrame = 0;
  rail.classList.remove("is-wheel-scrolling");
}

function normalizeRailPosition() {
  if (railLoopCycle <= 0) return 0;
  const cycles = Math.floor((rail.scrollLeft - railLoopStart) / railLoopCycle);
  if (!cycles) return 0;
  const shift = -cycles * railLoopCycle;
  rail.scrollLeft += shift;
  if (wheelFrame) wheelTarget += shift;
  if (dragState) dragState.startScrollLeft += shift;
  return shift;
}

function nearestRailTarget() {
  const cards = railCards();
  if (!cards.length) return rail.scrollLeft;
  const railRect = rail.getBoundingClientRect();
  const snapStart = railRect.left + (parseFloat(getComputedStyle(rail).paddingLeft) || 0);
  const nearest = cards.reduce((best, card) => {
    const distance = Math.abs(card.getBoundingClientRect().left - snapStart);
    return distance < best.distance ? { card, distance } : best;
  }, { card: cards[0], distance: Infinity });
  const target = rail.scrollLeft + nearest.card.getBoundingClientRect().left - snapStart;
  return Math.max(0, Math.min(rail.scrollWidth - rail.clientWidth, target));
}

function settleRailOnNearestCard() {
  rail.scrollTo({ left: nearestRailTarget(), behavior: prefersReducedMotion.matches ? "instant" : "smooth" });
}

function startRailInertia(velocity) {
  if (prefersReducedMotion.matches || Math.abs(velocity) < 0.05) {
    settleRailOnNearestCard();
    return;
  }
  rail.classList.add("is-inertial");
  let previousTime = performance.now();
  const tick = (now) => {
    const elapsed = Math.min(32, now - previousTime);
    previousTime = now;
    const before = rail.scrollLeft;
    rail.scrollLeft += velocity * elapsed;
    normalizeRailPosition();
    if (Math.abs(rail.scrollLeft - before) < 0.1) velocity = 0;
    else velocity *= Math.pow(0.94, elapsed / 16.67);
    if (Math.abs(velocity) > 0.025) {
      inertiaFrame = requestAnimationFrame(tick);
      return;
    }
    inertiaFrame = 0;
    rail.classList.remove("is-inertial");
    settleRailOnNearestCard();
  };
  inertiaFrame = requestAnimationFrame(tick);
}

function finishRailDrag(event) {
  if (!dragState || (event?.pointerId != null && event.pointerId !== dragState.pointerId)) return;
  const finishedDrag = dragState;
  dragState = null;
  rail.classList.remove("is-dragging");
  if (!finishedDrag.moved) return;

  suppressDraggedClick = true;
  window.setTimeout(() => { suppressDraggedClick = false; }, 0);
  const idleTime = performance.now() - finishedDrag.lastTime;
  const velocity = idleTime > 80 ? 0 : Math.max(-2.4, Math.min(2.4, finishedDrag.velocity));
  startRailInertia(velocity);
}

rail.addEventListener("pointerdown", (event) => {
  if (event.pointerType !== "mouse" || event.button !== 0) return;
  stopRailInertia();
  stopRailWheelMotion();
  dragState = {
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    startScrollLeft: rail.scrollLeft,
    lastX: event.clientX,
    lastTime: performance.now(),
    velocity: 0,
    moved: false,
  };
  rail.classList.add("is-dragging");
});

document.addEventListener("pointermove", (event) => {
  if (!dragState || event.pointerId !== dragState.pointerId) return;
  const deltaX = event.clientX - dragState.startX;
  const deltaY = event.clientY - dragState.startY;
  if (Math.hypot(deltaX, deltaY) > 5) dragState.moved = true;
  if (!dragState.moved) return;
  event.preventDefault();
  rail.scrollLeft = dragState.startScrollLeft - deltaX;
  normalizeRailPosition();
  const now = performance.now();
  const elapsed = now - dragState.lastTime;
  if (elapsed > 0) dragState.velocity = -(event.clientX - dragState.lastX) / elapsed;
  dragState.lastX = event.clientX;
  dragState.lastTime = now;
}, { passive: false });

document.addEventListener("pointerup", finishRailDrag);
document.addEventListener("pointercancel", finishRailDrag);
rail.addEventListener("mouseleave", (event) => { if (dragState && event.buttons === 0) finishRailDrag(); });
window.addEventListener("blur", () => finishRailDrag());
rail.addEventListener("click", (event) => {
  if (!suppressDraggedClick) return;
  event.preventDefault();
  event.stopImmediatePropagation();
}, true);

function animateRailWheel() {
  const distance = wheelTarget - rail.scrollLeft;
  if (Math.abs(distance) < 0.5) {
    rail.scrollLeft = wheelTarget;
    wheelFrame = 0;
    rail.classList.remove("is-wheel-scrolling");
    settleRailOnNearestCard();
    return;
  }
  rail.scrollLeft += distance * 0.28;
  normalizeRailPosition();
  wheelFrame = requestAnimationFrame(animateRailWheel);
}

rail.addEventListener("wheel", (event) => {
  if (event.deltaY === 0) return;
  if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) {
    stopRailWheelMotion();
    wheelTarget = rail.scrollLeft;
    return;
  }
  const multiplier = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? rail.clientHeight : 1;
  const delta = event.deltaY * multiplier;
  const currentTarget = wheelFrame ? wheelTarget : rail.scrollLeft;
  const nextTarget = currentTarget + delta;
  event.preventDefault();
  stopRailInertia();
  wheelTarget = nextTarget;
  rail.classList.add("is-wheel-scrolling");
  if (!wheelFrame) wheelFrame = requestAnimationFrame(animateRailWheel);
}, { passive: false });

document.querySelectorAll("[data-rail]").forEach((button) => button.addEventListener("click", () => {
  const firstCard = rail.querySelector(".look-card");
  stopRailInertia();
  stopRailWheelMotion();
  rail.scrollBy({ left: ((firstCard?.getBoundingClientRect().width || 320) + 14) * (button.dataset.rail === "next" ? 1 : -1), behavior: prefersReducedMotion.matches ? "instant" : "smooth" });
}));
rail.addEventListener("click", (event) => {
  const card = event.target.closest("[data-look]");
  if (card) openLook(Number(card.dataset.look));
});
function openLook(index) {
  selectedLook = (index + lookbookItems.length) % lookbookItems.length;
  const item = lookbookItems[selectedLook];
  document.querySelector("#media-image").src = item.src;
  document.querySelector("#media-image").alt = item.alt;
  document.querySelector("#media-caption").textContent = `${String(selectedLook + 1).padStart(2, "0")} / ${item.title} · MINH HỌA`;
  openPanel(document.querySelector("#media-panel"));
}
document.querySelectorAll("[data-media-step]").forEach((button) => button.addEventListener("click", () => openLook(selectedLook + Number(button.dataset.mediaStep))));

document.querySelectorAll("[data-info]").forEach((button) => button.addEventListener("click", () => {
  document.querySelector("#info-copy").textContent = button.dataset.info;
  openPanel(document.querySelector("#info-panel"));
}));
document.querySelector("#newsletter-form").addEventListener("submit", (event) => {
  event.preventDefault();
  document.querySelector("#newsletter-status").textContent = "Đây là form demo — email chưa được gửi hay lưu lại.";
});

const reveals = [...document.querySelectorAll("[data-reveal]")];
if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => entries.forEach((entry) => {
    if (entry.isIntersecting) { entry.target.classList.add("is-in"); observer.unobserve(entry.target); }
  }), { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });
  reveals.forEach((item) => revealObserver.observe(item));
} else reveals.forEach((item) => item.classList.add("is-in"));

const hero = document.querySelector(".hero");
let scrollQueued = false;
function updateHeroParallax() {
  if (scrollQueued || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  scrollQueued = true;
  requestAnimationFrame(() => {
    const rect = hero.getBoundingClientRect();
    const shift = Math.max(-34, Math.min(56, (rect.top + rect.height * 0.5) * -0.045));
    hero.style.setProperty("--hero-shift", `${shift.toFixed(1)}px`);
    scrollQueued = false;
  });
}
window.addEventListener("scroll", updateHeroParallax, { passive: true });
window.addEventListener("resize", updateHeroParallax, { passive: true });
updateHeroParallax();

const faqData = {
  membership: { title: "MEMBERSHIP", questions: [
    { question: "Đăng ký membership như thế nào?", answer: "Membership chưa được triển khai trong bản demo. Khi có chương trình chính thức, XUAN TIN sẽ công bố cách đăng ký tại đây." },
    { question: "Tài khoản có lưu lịch sử đơn hàng không?", answer: "Hiện trang chưa kết nối hệ thống tài khoản hoặc đơn hàng. Đăng nhập bằng số điện thoại chỉ là mô phỏng giao diện." },
  ] },
  shipping: { title: "SHIPPING", questions: [
    { question: "Shop giao hàng ở đâu, mất bao lâu?", answer: "Shop nhận yêu cầu giao hàng toàn quốc. Thời gian dự kiến phụ thuộc địa chỉ, tuyến và đơn vị vận chuyển; shop sẽ báo qua Zalo trước khi bạn xác nhận. Khoảng 3–5 ngày hiện là thời hạn yêu cầu đổi, không phải cam kết thời gian giao." },
    { question: "Phí giao hàng được tính thế nào?", answer: "Chưa có bảng cước cố định trên website. Shop sẽ báo phí theo địa chỉ và gói hàng trước khi bạn xác nhận; bạn có thể quyết định sau khi biết tổng chi phí." },
  ] },
  returns: { title: "RETURNS & EXCHANGES", questions: [
    { question: "Mình có bao lâu để yêu cầu đổi/trả?", answer: "Shop nhận yêu cầu đổi trong khoảng 3–5 ngày tùy khu vực. Hãy nhắn shop qua Zalo sớm sau khi nhận hàng để xác nhận thời hạn áp dụng cho địa chỉ của bạn." },
    { question: "Điều kiện đổi/trả và phí gửi lại thế nào?", answer: "Sản phẩm cần nguyên vẹn 100% như lúc shop gửi và shop chịu phí gửi trả. Chi tiết chính sách vẫn đang được cập nhật; hãy xác nhận hướng dẫn qua Zalo trước khi gửi lại sản phẩm." },
  ] },
  care: { title: "PRODUCT CARE", questions: [
    { question: "Cách giặt và bảo quản sản phẩm?", answer: "Catalog hiện chưa có chất liệu thật. Khi mua sản phẩm, hãy ưu tiên hướng dẫn trên nhãn giặt của từng món." },
    { question: "Màu sắc trên website có giống sản phẩm thật không?", answer: "Hình ảnh hiện tại là minh họa vector. Màu và chất liệu thật sẽ được cập nhật trong catalog trước khi mở bán." },
  ] },
  payment: { title: "PAYMENT", questions: [
    { question: "Shop nhận thanh toán bằng cách nào?", answer: "Shop nhận COD hoặc chuyển khoản. Sau khi kiểm tra sản phẩm, giá và phí giao, shop sẽ xác nhận phương thức và hướng dẫn qua Zalo. Website không nhận thanh toán; bạn quyết định sau khi nhận đủ thông tin." },
    { question: "Giá đang hiển thị có phải giá bán thật không?", answer: "Không. Tên sản phẩm, hình minh họa, size và giá hiện tại đều là dữ liệu mẫu để trình diễn giao diện." },
  ] },
};
const faqItems = document.querySelector("#faq-items");
function renderFaqCategory(category) {
  const content = faqData[category] || faqData.membership;
  document.querySelector("#faq-category-title").textContent = content.title;
  document.querySelectorAll("[data-faq-topic]").forEach((button) => {
    const active = button.dataset.faqTopic === category;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  faqItems.innerHTML = content.questions.map((item, index) => {
    const id = `faq-answer-${category}-${index}`;
    return `<article class="faq-item"><h3><button type="button" class="faq-question" aria-expanded="false" aria-controls="${id}"><span>${escapeHtml(item.question)}</span><i aria-hidden="true">+</i></button></h3><div class="faq-answer" id="${id}" aria-hidden="true" inert><div><p>${escapeHtml(item.answer)}</p></div></div></article>`;
  }).join("");
}
document.querySelectorAll("[data-faq-topic]").forEach((button) => button.addEventListener("click", () => renderFaqCategory(button.dataset.faqTopic)));
faqItems.addEventListener("click", (event) => {
  const button = event.target.closest(".faq-question");
  if (!button) return;
  const item = button.closest(".faq-item");
  const opening = button.getAttribute("aria-expanded") !== "true";
  faqItems.querySelectorAll(".faq-item").forEach((other) => {
    const otherButton = other.querySelector(".faq-question");
    const answer = other.querySelector(".faq-answer");
    const active = other === item && opening;
    other.classList.toggle("is-open", active);
    otherButton.setAttribute("aria-expanded", String(active));
    answer.setAttribute("aria-hidden", String(!active));
    answer.inert = !active;
  });
});
renderFaqCategory("membership");

const pageViews = [...document.querySelectorAll("[data-page-view]")];
const routeAliases = { home: "home", top: "home", lookbook: "home", shop: "shop", about: "about", care: "care", faq: "faq" };
function renderCurrentPage() {
  const key = window.location.hash.replace(/^#/, "") || "home";
  const page = routeAliases[key] || "home";
  pageViews.forEach((view) => {
    const active = view.dataset.pageView === page;
    view.hidden = !active;
    view.classList.toggle("is-active", active);
    view.classList.remove("is-entering");
    if (active) requestAnimationFrame(() => view.classList.add("is-entering"));
  });
  document.querySelectorAll("[data-page-route]").forEach((link) => {
    if (link.dataset.pageRoute === page) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  requestAnimationFrame(() => {
    if (page === "home") {
      recenterRailOnOriginal(currentRailIndex);
      updateRailPosition();
    }
    const anchor = key === "lookbook" || key === "top" ? document.getElementById(key) : null;
    const top = anchor ? anchor.getBoundingClientRect().top + window.scrollY - 76 : 0;
    window.scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    updateHeroParallax();
  });
}
function navigateToHash(hash) {
  const next = `#${hash}`;
  if (window.location.hash === next) { renderCurrentPage(); return; }
  window.history.pushState(null, "", next);
  renderCurrentPage();
}
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  const hash = link.getAttribute("href").slice(1);
  if (!routeAliases[hash]) return;
  link.addEventListener("click", (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigateToHash(hash);
    closeMenu();
  });
});
window.addEventListener("popstate", renderCurrentPage);
window.addEventListener("hashchange", renderCurrentPage);
renderCurrentPage();
