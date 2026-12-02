import { VietQR } from "vietqr";

const localOrdersKey = "xt-customer-orders";
const bankId = (import.meta.env.VITE_VIETQR_BANK_ID || "").trim();
const accountNumber = (import.meta.env.VITE_VIETQR_ACCOUNT_NO || "").trim();
const accountName = (import.meta.env.VITE_VIETQR_ACCOUNT_NAME || "").trim();

export function initCheckout({
  bag, productById, formatPrice, escapeHtml, garmentSvg, saveBag, updateBag,
  isValidVietnamesePhone, toNationalPhone, toInternationalPhone, maskPhone,
  supabaseConfigured, sendPhoneOtp, verifyPhoneOtp, createStoreOrder,
  getAuthUser, getAccountPhone, getCustomerProfile, setCustomerProfile, applyAuthenticatedSession,
  navigateToHash,
}) {
  const $ = (selector) => document.querySelector(selector);
  const form = $("#checkout-form");
  const phone = $("#checkout-phone");
  const phoneError = $("#checkout-phone-error");
  const status = $("#checkout-status");
  const submit = $("#checkout-submit");
  const otpBlock = $("#checkout-otp-block");
  const otpInput = $("#checkout-otp");
  const payment = $("#checkout-payment");
  const checkoutContent = $("#checkout-content");
  const receipt = $("#order-receipt");
  let orderCode = "";
  let otpSent = false;
  let otpPhone = "";
  let qrRequest = 0;

  function subtotal() {
    return bag.reduce((sum, item) => sum + (productById(item.id)?.price || 0) * Number(item.qty || 0), 0);
  }
  function itemsFromBag() {
    return bag.map((item) => {
      const product = productById(item.id);
      return product ? {
        product_id: product.id, code: product.code || "", name: product.name,
        size: item.size, color: item.colorName, quantity: item.qty,
        unit_price: product.price, image_url: product.imageUrl || "",
        is_demo: Boolean(product.isDemo),
      } : null;
    }).filter(Boolean);
  }
  function renderCart() {
    const container = $("#cart-page-items");
    if (!container) return;
    const validItems = bag.filter((item) => productById(item.id));
    container.innerHTML = validItems.length ? validItems.map((item) => {
      const index = bag.indexOf(item);
      const product = productById(item.id);
      const thumbnail = product.imageUrl
        ? `<img src="${escapeHtml(product.imageUrl)}" alt="" loading="lazy" draggable="false">`
        : garmentSvg(product, "front", true);
      const stockLimit = Number(product.stockBySize?.[item.size] || 0);
      const atLimit = !product.isDemo && (item.qty >= stockLimit || item.qty >= 99);
      return `<article class="cart-page-line"><div class="cart-thumb" style="--garment-color:${escapeHtml(item.color || "#191a18")}">${thumbnail}</div><div class="cart-page-product"><p class="product-kicker">${escapeHtml(product.note)}${product.isDemo ? " · DEMO" : ""}</p><h2>${escapeHtml(product.name)}</h2><p class="cart-variant">SIZE ${escapeHtml(item.size)} · MÀU ${escapeHtml(item.colorName)}</p><p class="cart-unit-price">${formatPrice(product.price)} <span>VND / SP</span></p></div><div class="cart-page-quantity" aria-label="Điều chỉnh số lượng"><button type="button" data-page-qty="-1" data-index="${index}" aria-label="Giảm số lượng">−</button><span>${item.qty}</span><button type="button" data-page-qty="1" data-index="${index}" aria-label="Tăng số lượng"${atLimit ? " disabled" : ""}>+</button></div><strong class="cart-line-total">${formatPrice(product.price * item.qty)}</strong><button type="button" class="cart-page-remove" data-page-remove="${index}" aria-label="Xóa ${escapeHtml(product.name)}">×</button></article>`;
    }).join("") : `<div class="cart-page-empty"><p>Giỏ hàng đang trống.</p><a class="button button-black" href="#shop">KHÁM PHÁ CATALOG <span aria-hidden="true">↘</span></a></div>`;
    $("#cart-page-total").textContent = formatPrice(subtotal());
    $("#cart-clear-all").hidden = !validItems.length;
    updateCartState();
  }
  function renderSummary() {
    const container = $("#checkout-summary-items");
    if (!container) return;
    container.innerHTML = bag.map((item) => {
      const product = productById(item.id);
      return product ? `<article class="checkout-summary-item"><span>${escapeHtml(product.name)}<small>${escapeHtml(item.colorName)} · SIZE ${escapeHtml(item.size)} × ${item.qty}</small></span><strong>${formatPrice(product.price * item.qty)}</strong></article>` : "";
    }).join("");
    $("#checkout-summary-total").textContent = formatPrice(subtotal());
  }
  function updateCartState() {
    const terms = $("#cart-terms");
    const button = $("#cart-checkout");
    if (terms && button) button.disabled = bag.length === 0 || !terms.checked;
  }
  function newOrderCode() {
    const digits = crypto.getRandomValues(new Uint32Array(1))[0] % 1000000;
    return `XT-${new Date().getFullYear()}-${String(digits).padStart(6, "0")}`;
  }
  async function renderVietQR() {
    const card = $("#vietqr-card");
    if (!card) return;
    card.hidden = payment.value !== "BANK_TRANSFER";
    if (card.hidden) return;
    const image = $("#vietqr-image");
    const placeholder = $("#vietqr-placeholder");
    const setupNote = $("#vietqr-setup-note");
    $("#vietqr-amount").textContent = formatPrice(subtotal());
    $("#vietqr-memo").textContent = orderCode ? orderCode.replace(/-/g, " ") : "Mã sẽ tạo khi thanh toán";
    $("#vietqr-account-name").textContent = accountName || "Chưa cấu hình";
    $("#vietqr-account-number").textContent = accountNumber || "—";
    image.hidden = true;
    placeholder.hidden = false;
    const requestId = ++qrRequest;
    if (bag.some((item) => productById(item.id)?.isDemo)) {
      placeholder.textContent = "Giỏ có sản phẩm minh họa. Vui lòng không chuyển khoản.";
      setupNote.textContent = "Sản phẩm demo chưa thể tạo đơn thanh toán.";
      return;
    }
    if (!bankId || !accountNumber || !accountName) {
      placeholder.textContent = "QR sẽ xuất hiện khi shop cấu hình thông tin ngân hàng.";
      setupNote.textContent = "Chưa có tài khoản nhận tiền. Shop sẽ xác nhận thông tin qua Zalo; chưa cần chuyển khoản.";
      return;
    }
    placeholder.textContent = "Đang tạo mã VietQR…";
    setupNote.textContent = "Kiểm tra người nhận, số tiền và nội dung trước khi chuyển. Phí giao chưa bao gồm.";
    try {
      const generator = new VietQR();
      const memo = orderCode.replace(/-/g, " ");
      const result = await generator.genQRCodeBase64({
        bank: bankId, accountName, accountNumber, amount: String(subtotal()), memo, media: "png",
      });
      if (requestId !== qrRequest) return;
      const qrDataUrl = result?.data?.data?.qrDataURL;
      if (!qrDataUrl) throw new Error("VietQR_EMPTY");
      image.src = qrDataUrl;
      image.hidden = false;
      placeholder.hidden = true;
    } catch (error) {
      if (requestId !== qrRequest) return;
      console.warn("Không tạo được mã VietQR.", error);
      placeholder.textContent = "Chưa tạo được mã QR. Shop sẽ gửi hướng dẫn qua Zalo.";
      setupNote.textContent = "Chưa cần chuyển khoản. Shop sẽ xác nhận đơn và hướng dẫn thanh toán.";
    }
  }
  function localOrders() {
    try {
      const value = JSON.parse(localStorage.getItem(localOrdersKey) || "[]");
      return Array.isArray(value) ? value : [];
    } catch { return []; }
  }
  function saveLocalOrder(order) {
    try {
      const orders = localOrders().filter((item) => item.order_code !== order.order_code);
      orders.unshift(order);
      localStorage.setItem(localOrdersKey, JSON.stringify(orders.slice(0, 30)));
      return true;
    } catch { return false; }
  }
  function makeOrder(localDraft = false) {
    return {
      id: localDraft ? `local-${Date.now()}` : "",
      order_code: orderCode,
      customer_phone: toNationalPhone(phone.value.replace(/[\s-]/g, "")),
      customer_name: $("#checkout-name").value.trim(),
      shipping_address: $("#checkout-address").value.trim(),
      note: $("#checkout-note").value.trim(),
      items: itemsFromBag(),
      total_amount: subtotal(),
      payment_method: payment.value,
      status: localDraft ? "local_draft" : "pending",
      local_state: localDraft ? "pending_sync" : "synced",
      created_at: new Date().toISOString(),
    };
  }
  function itemMarkup(items = []) {
    return items.map((item) => `<div><span>${escapeHtml(item.name)} · ${escapeHtml(item.color || item.color_name || "")} · ${escapeHtml(item.size)} × ${Number(item.quantity) || 1}</span><strong>${formatPrice((Number(item.unit_price) || 0) * (Number(item.quantity) || 1))}</strong></div>`).join("");
  }
  function showReceipt(order, { localDraft = false, reason = "" } = {}) {
    $("#receipt-title").innerHTML = localDraft ? "Đã lưu<br><em>bản nháp.</em>" : "Đặt hàng<br><em>thành công!</em>";
    $("#receipt-eyebrow").textContent = localDraft ? "XUAN TIN / LOCAL DRAFT" : "XUAN TIN / ORDER RECEIVED";
    $("#receipt-status").textContent = localDraft
      ? `Đơn chưa gửi đến shop. ${reason || "Bản nháp được lưu trên thiết bị này; hãy kết nối lại để tạo đơn thật."}`
      : "Đơn đã được ghi vào Supabase. Shop sẽ kiểm tra tồn kho và xác nhận phí giao qua Zalo.";
    $("#receipt-code").textContent = order.order_code;
    $("#receipt-items").innerHTML = itemMarkup(order.items);
    $("#receipt-total").textContent = formatPrice(Number(order.total_amount) || 0);
    $("#receipt-footnote").textContent = localDraft
      ? "Không chuyển khoản cho bản nháp. Khi có kết nối, hãy kiểm tra catalog và gửi lại đơn."
      : "Website chưa thu tiền. Shop xác nhận COD/chuyển khoản, phí giao và thời gian giao trước khi xử lý.";
    checkoutContent.hidden = true;
    receipt.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function networkFailure(error) {
    return error instanceof TypeError || /failed to fetch|network error|network request|offline|timed? ?out/i.test(String(error?.message || error || ""));
  }
  function saveOfflineDraft(reason) {
    const order = makeOrder(true);
    const saved = saveLocalOrder(order);
    bag.splice(0, bag.length);
    saveBag();
    updateBag();
    showReceipt(order, { localDraft: true, reason: saved ? reason : "Trình duyệt không cho lưu dữ liệu trên thiết bị. Hãy giữ lại mã đơn này." });
  }
  function validatePhone(showError = false) {
    const clean = phone.value.replace(/[\s-]/g, "");
    if (phone.value !== clean) phone.value = clean;
    const valid = isValidVietnamesePhone(clean);
    phone.setAttribute("aria-invalid", String(showError && !valid));
    phoneError.hidden = !showError || valid;
    return valid;
  }
  function openCheckout() {
    if (!bag.length) return;
    if (!$("#cart-terms").checked) {
      $("#cart-terms-error").hidden = false;
      $("#cart-terms").focus();
      return;
    }
    $("#cart-terms-error").hidden = true;
    orderCode = newOrderCode();
    form.reset();
    const profile = getCustomerProfile() || {};
    $("#checkout-name").value = profile.full_name || "";
    $("#checkout-address").value = profile.default_address || "";
    const verifiedPhone = getAccountPhone() || getAuthUser()?.phone || "";
    if (verifiedPhone) $("#checkout-phone").value = toNationalPhone(verifiedPhone);
    phone.setAttribute("aria-invalid", "false");
    phoneError.hidden = true;
    status.textContent = "";
    otpBlock.hidden = true;
    otpInput.value = "";
    otpSent = false;
    otpPhone = "";
    checkoutContent.hidden = false;
    receipt.hidden = true;
    renderSummary();
    renderVietQR();
    navigateToHash("checkout");
  }
  phone.addEventListener("input", () => {
    if (phone.value.trim()) validatePhone(true);
    else { phone.setAttribute("aria-invalid", "false"); phoneError.hidden = true; }
    const normalized = toNationalPhone(phone.value.replace(/[\s-]/g, ""));
    if (otpSent && normalized !== otpPhone) {
      otpSent = false;
      otpPhone = "";
      otpBlock.hidden = true;
      status.textContent = "Số điện thoại đã đổi. Bạn cần yêu cầu mã SMS mới.";
    }
  });
  otpInput.addEventListener("input", () => {
    otpInput.value = otpInput.value.replace(/\D/g, "").slice(0, 6);
  });
  payment.addEventListener("change", renderVietQR);
  $("#cart-terms").addEventListener("change", () => {
    $("#cart-terms-error").hidden = true;
    updateCartState();
  });
  $("#cart-checkout").addEventListener("click", openCheckout);
  $("#cart-clear-all").addEventListener("click", () => {
    bag.splice(0, bag.length);
    saveBag();
    updateBag();
  });
  $("#cart-page-items").addEventListener("click", (event) => {
    const quantity = event.target.closest("[data-page-qty]");
    const remove = event.target.closest("[data-page-remove]");
    if (quantity) {
      const item = bag[Number(quantity.dataset.index)];
      if (item) {
        item.qty += Number(quantity.dataset.pageQty);
        if (item.qty <= 0) bag.splice(Number(quantity.dataset.index), 1);
      }
    }
    if (remove) bag.splice(Number(remove.dataset.pageRemove), 1);
    saveBag();
    updateBag();
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    if (!validatePhone(true)) { phone.focus(); return; }
    const nationalPhone = toNationalPhone(phone.value);
    const realProductsOnly = bag.length > 0 && bag.every((item) => productById(item.id) && !productById(item.id).isDemo);
    submit.disabled = true;
    status.textContent = "";
    try {
      if (!supabaseConfigured || !realProductsOnly) {
        const reason = !realProductsOnly
          ? "Giỏ đang có sản phẩm minh họa; sản phẩm demo không thể gửi đơn mua thật."
          : "Supabase chưa được kết nối.";
        saveOfflineDraft(reason);
        return;
      }
      const currentUser = getAuthUser();
      if (!currentUser || toNationalPhone(currentUser.phone || "") !== nationalPhone) {
        if (!otpSent || otpPhone !== nationalPhone) {
          status.textContent = "Đang gửi mã xác thực SMS…";
          try {
            const { error } = await sendPhoneOtp(toInternationalPhone(nationalPhone));
            if (error) throw error;
          } catch (error) {
            if (networkFailure(error)) {
              saveOfflineDraft("Không có kết nối để xác thực SMS. Bản nháp chỉ lưu trên thiết bị này.");
              return;
            }
            throw error;
          }
          otpPhone = nationalPhone;
          otpSent = true;
          $("#checkout-otp-destination").textContent = maskPhone(nationalPhone);
          otpBlock.hidden = false;
          status.textContent = "Mã đã được gửi. Nhập mã SMS để lưu đơn thật lên Supabase.";
          otpInput.focus();
          return;
        }
        if (otpInput.value.length !== 6) {
          status.textContent = "Nhập đủ 6 chữ số trong mã SMS.";
          otpInput.focus();
          return;
        }
        const { data, error } = await verifyPhoneOtp(toInternationalPhone(nationalPhone), otpInput.value);
        if (error) throw error;
        if (!data.session) throw new Error("AUTH_SESSION_MISSING");
        await applyAuthenticatedSession(data.session);
        otpSent = false;
        otpPhone = "";
        otpBlock.hidden = true;
      }
      status.textContent = "Đang kiểm tra tồn kho và lưu đơn…";
      const result = await createStoreOrder({
        orderCode,
        customerName: $("#checkout-name").value.trim(),
        customerPhone: nationalPhone,
        shippingAddress: $("#checkout-address").value.trim(),
        paymentMethod: payment.value,
        items: bag.map((item) => ({
          product_id: productById(item.id).id, size: item.size,
          color_name: item.colorName, quantity: item.qty,
        })),
        note: $("#checkout-note").value.trim(),
      });
      const order = { ...makeOrder(), ...result, customer_phone: nationalPhone };
      saveLocalOrder(order);
      setCustomerProfile({ ...(getCustomerProfile() || {}), full_name: order.customer_name, default_address: order.shipping_address });
      bag.splice(0, bag.length);
      saveBag();
      updateBag();
      showReceipt(order);
      document.dispatchEvent(new CustomEvent("xt:order-saved"));
    } catch (error) {
      if (networkFailure(error)) {
        saveOfflineDraft("Kết nối gián đoạn. Bản nháp chỉ lưu trên thiết bị này, chưa gửi đến shop.");
      } else {
        const message = String(error?.message || error);
        status.textContent = /INVALID_ORDER_CODE|duplicate key|23505/i.test(message)
          ? "Mã đơn vừa bị trùng. Hãy quay lại giỏ và bắt đầu checkout lại."
          : /INSUFFICIENT_STOCK|PRODUCT_UNAVAILABLE/i.test(message)
            ? "Một sản phẩm vừa hết hàng hoặc không còn bán. Hãy cập nhật giỏ và thử lại."
            : /DEMO_PRODUCT_CANNOT_BE_PURCHASED/i.test(message)
              ? "Sản phẩm minh họa không thể đặt mua. Shop cần cập nhật sản phẩm thật."
              : /Invalid OTP|otp.*invalid|token.*invalid/i.test(message)
                ? "Mã SMS chưa đúng hoặc đã hết hạn. Hãy thử lại."
                : "Chưa thể lưu đơn. Kiểm tra lại thông tin rồi thử lại, hoặc liên hệ shop qua Zalo.";
      }
    } finally {
      submit.disabled = false;
    }
  });
  updateCartState();
  renderCart();
  renderSummary();
  return {
    refresh: () => {
      renderCart();
      renderSummary();
      updateCartState();
      if (payment.value === "BANK_TRANSFER") renderVietQR();
    },
  };
}
