(function () {
  "use strict";

  var config = window.HOGARVIVO_CONFIG || {};
  var products = window.HOGARVIVO_PRODUCTS || [];
  var STORAGE_KEY = "hogarvivo_orders";

  var header = document.getElementById("site-header");
  var catalogGrid = document.getElementById("catalog-grid");
  var filterGroup = document.getElementById("category-filter");
  var footerWaLink = document.getElementById("footer-wa-link");

  var drawer = document.getElementById("order-drawer");
  var drawerClose = document.getElementById("drawer-close");
  var drawerImg = document.getElementById("drawer-prod-img");
  var drawerName = document.getElementById("drawer-prod-name");
  var drawerShipping = document.getElementById("drawer-prod-shipping");
  var pack1Input = document.getElementById("pack-1");
  var pack2Input = document.getElementById("pack-2");
  var pack1PriceEl = document.getElementById("pack-1-price");
  var pack2PriceEl = document.getElementById("pack-2-price");
  var orderForm = document.getElementById("order-form");
  var deptSelect = document.getElementById("customer-dept");
  var formError = document.getElementById("form-error");
  var orderTotalEl = document.getElementById("order-total");

  var confirmBox = document.getElementById("confirm-box");
  var confirmHeading = document.getElementById("confirm-heading");
  var confirmSummary = document.getElementById("confirm-summary");
  var confirmWaBtn = document.getElementById("confirm-wa-btn");
  var confirmCopyBtn = document.getElementById("confirm-copy-btn");

  var activeProduct = null;
  var lastTriggerBtn = null;

  function formatCOP(amount) {
    return "$ " + Number(amount || 0).toLocaleString("es-CO");
  }

  function escapeHtml(text) {
    var div = document.createElement("div");
    div.textContent = String(text || "");
    return div.innerHTML;
  }

  function updateHeaderScroll() {
    if (!header) return;
    if (window.scrollY > 24) {
      header.classList.add("is-scrolled");
    } else {
      header.classList.remove("is-scrolled");
    }
  }

  function populateDepartments() {
    if (!deptSelect) return;
    var list = config.departments || [];
    var html = '<option value="">Elige departamento</option>';
    list.forEach(function (dept) {
      html += '<option value="' + escapeHtml(dept) + '">' + escapeHtml(dept) + "</option>";
    });
    deptSelect.innerHTML = html;
  }

  function renderCatalog(category) {
    if (!catalogGrid) return;
    var items = products.filter(function (p) {
      return category === "Todos" || p.category === category;
    });

    if (items.length === 0) {
      catalogGrid.innerHTML = "<p>No hay productos disponibles en esta categoría por ahora.</p>";
      return;
    }

    var html = items.map(function (p) {
      var specsHtml = (p.specs || []).map(function (s) {
        return "<li>" + escapeHtml(s) + "</li>";
      }).join("");

      return (
        '<article class="product-item">' +
          '<div class="product-media">' +
            '<img src="' + escapeHtml(p.image) + '" alt="' + escapeHtml(p.name) + '" loading="lazy">' +
          "</div>" +
          '<span class="product-meta-line">' + escapeHtml(p.category) + "</span>" +
          '<h3 class="product-title">' + escapeHtml(p.name) + "</h3>" +
          '<p class="product-desc">' + escapeHtml(p.shortBenefit) + "</p>" +
          '<ul class="product-specs">' + specsHtml + "</ul>" +
          '<div class="product-footer">' +
            '<div class="product-price-group">' +
              '<span class="product-price tabular">' + formatCOP(p.price) + "</span>" +
              '<span class="product-pack-note tabular">Pack x2 por ' + formatCOP(p.pack2Price) + "</span>" +
            "</div>" +
            '<button type="button" class="btn-primary js-order-btn" data-product-id="' + escapeHtml(p.id) + '">Pedir contraentrega</button>' +
          "</div>" +
        "</article>"
      );
    }).join("");

    catalogGrid.innerHTML = html;
  }

  function updateSelectedTotal() {
    if (!activeProduct) return;
    var qty = pack2Input.checked ? 2 : 1;
    var total = qty === 2 ? activeProduct.pack2Price : activeProduct.price;
    orderTotalEl.textContent = formatCOP(total);
  }

  function openDrawer(productId, triggerBtn) {
    var product = products.find(function (p) {
      return p.id === productId;
    });
    if (!product) return;

    activeProduct = product;
    lastTriggerBtn = triggerBtn || null;

    drawerImg.src = product.image;
    drawerImg.alt = product.name;
    drawerName.textContent = product.name;
    if (drawerShipping && config.shippingLabel) {
      drawerShipping.textContent = config.shippingLabel;
    }

    pack1Input.checked = true;
    pack1PriceEl.textContent = formatCOP(product.price);
    pack2PriceEl.textContent = formatCOP(product.pack2Price);
    updateSelectedTotal();

    formError.classList.add("hidden");
    formError.textContent = "";
    orderForm.classList.remove("hidden");
    confirmBox.classList.add("hidden");

    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    setTimeout(function () {
      var nameInput = document.getElementById("customer-name");
      if (nameInput) nameInput.focus();
    }, 60);
  }

  function closeDrawer() {
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastTriggerBtn && typeof lastTriggerBtn.focus === "function") {
      lastTriggerBtn.focus();
    }
  }

  function cleanPhone(raw) {
    var digits = String(raw || "").replace(/\D/g, "");
    if (digits.length === 12 && digits.indexOf("57") === 0) {
      digits = digits.slice(2);
    }
    return digits;
  }

  function saveOrderLocal(order) {
    try {
      var existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (!Array.isArray(existing)) existing = [];
      existing.unshift(order);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
    } catch (e) {
      // Ignora fallo de almacenamiento privado sin bloquear al cliente
    }
  }

  function sendToGoogleSheets(order) {
    var url = (config.googleSheetsWebhookUrl || "").trim();
    if (!url) return;
    try {
      fetch(url, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(order)
      }).catch(function () {});
    } catch (e) {}
  }

  function buildWhatsappMessage(order) {
    return (
      "Hola HogarVivo, quiero confirmar mi pedido contraentrega:\n\n" +
      "Código: " + order.code + "\n" +
      "Producto: " + order.productName + " (x" + order.quantity + ")\n" +
      "Total a pagar al recibir: " + formatCOP(order.total) + "\n\n" +
      "Nombre: " + order.customerName + "\n" +
      "Celular: " + order.phone + "\n" +
      "Departamento: " + order.department + "\n" +
      "Ciudad: " + order.city + "\n" +
      "Dirección: " + order.address + "\n" +
      (order.reference ? "Referencia: " + order.reference + "\n" : "") +
      "\nQuedo atento para confirmar el despacho."
    );
  }

  function handleFormSubmit(event) {
    event.preventDefault();
    if (!activeProduct) return;

    var customerName = document.getElementById("customer-name").value.trim();
    var phone = cleanPhone(document.getElementById("customer-phone").value);
    var department = deptSelect.value.trim();
    var city = document.getElementById("customer-city").value.trim();
    var address = document.getElementById("customer-address").value.trim();
    var reference = document.getElementById("customer-ref").value.trim();

    if (customerName.length < 3) {
      showError("Escribe tu nombre completo para la guía de envío.");
      return;
    }
    if (phone.length !== 10 || phone.charAt(0) !== "3") {
      showError("Ingresa un número celular colombiano válido de 10 dígitos (inicia por 3).");
      return;
    }
    if (!department) {
      showError("Selecciona tu departamento.");
      return;
    }
    if (city.length < 2) {
      showError("Escribe tu ciudad o municipio.");
      return;
    }
    if (address.length < 6) {
      showError("Escribe tu dirección exacta con barrio y número de casa o apartamento.");
      return;
    }

    formError.classList.add("hidden");

    var quantity = pack2Input.checked ? 2 : 1;
    var total = quantity === 2 ? activeProduct.pack2Price : activeProduct.price;
    var randomNum = Math.floor(1000 + Math.random() * 9000);

    var order = {
      code: "HV-" + randomNum,
      createdAt: new Date().toISOString(),
      productId: activeProduct.id,
      productName: activeProduct.name,
      quantity: quantity,
      total: total,
      customerName: customerName,
      phone: phone,
      department: department,
      city: city,
      address: address,
      reference: reference,
      status: "Nuevo"
    };

    saveOrderLocal(order);
    sendToGoogleSheets(order);

    var waText = buildWhatsappMessage(order);
    var waNumber = config.whatsappNumber || "573152587012";
    var waUrl = "https://wa.me/" + waNumber + "?text=" + encodeURIComponent(waText);

    confirmHeading.textContent = "Pedido " + order.code + " registrado";
    confirmSummary.textContent = waText;
    confirmWaBtn.href = waUrl;

    orderForm.classList.add("hidden");
    confirmBox.classList.remove("hidden");

    try {
      window.open(waUrl, "_blank", "noopener,noreferrer");
    } catch (e) {}
  }

  function showError(msg) {
    formError.textContent = msg;
    formError.classList.remove("hidden");
  }

  function init() {
    if (footerWaLink && config.whatsappNumber) {
      footerWaLink.href = "https://wa.me/" + config.whatsappNumber;
      footerWaLink.textContent = "WhatsApp: " + (config.whatsappDisplay || "+57 315 258 7012");
    }

    populateDepartments();
    renderCatalog("Todos");
    updateHeaderScroll();

    window.addEventListener("scroll", updateHeaderScroll, { passive: true });

    if (filterGroup) {
      filterGroup.addEventListener("change", function (e) {
        if (e.target && e.target.name === "category") {
          renderCatalog(e.target.value);
        }
      });
    }

    if (catalogGrid) {
      catalogGrid.addEventListener("click", function (e) {
        var btn = e.target.closest(".js-order-btn");
        if (btn) {
          openDrawer(btn.getAttribute("data-product-id"), btn);
        }
      });
    }

    pack1Input.addEventListener("change", updateSelectedTotal);
    pack2Input.addEventListener("change", updateSelectedTotal);
    orderForm.addEventListener("submit", handleFormSubmit);

    drawerClose.addEventListener("click", closeDrawer);
    drawer.addEventListener("click", function (e) {
      if (e.target === drawer) {
        closeDrawer();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) {
        closeDrawer();
      }
    });

    confirmCopyBtn.addEventListener("click", function () {
      var text = confirmSummary.textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          confirmCopyBtn.textContent = "Resumen copiado";
          setTimeout(function () {
            confirmCopyBtn.textContent = "Copiar resumen";
          }, 2000);
        });
      }
    });
  }

  init();
})();
