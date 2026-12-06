(function () {
  "use strict";

  var config = window.HOGARVIVO_CONFIG || {};
  var products = window.HOGARVIVO_PRODUCTS || [];
  var ORDERS_KEY = "hogarvivo_orders";
  var CHECKLIST_KEY = "hogarvivo_winner_checklist";

  var CHECKLIST_RULES = [
    {
      id: "rule-margin",
      title: "Ganancia neta promedio mayor a $25.000 COP",
      desc: "Comprobado en la Calculadora Dropi incluyendo flete y 15% de devoluciones."
    },
    {
      id: "rule-no-size",
      title: "Sin tallas ni variantes complejas",
      desc: "El producto funciona igual para cualquier persona u hogar, evitando cambios por talla."
    },
    {
      id: "rule-stock",
      title: "Proveedor verificado en Dropi con más de 30 unidades en stock",
      desc: "Revisa calificación del proveedor y evita quedarte sin inventario tras recibir pedidos."
    },
    {
      id: "rule-visual",
      title: "Demostración visual clara en menos de 3 segundos",
      desc: "El problema y la solución se entienden en video sin necesidad de largas explicaciones."
    },
    {
      id: "rule-durability",
      title: "Bajo riesgo de daño durante transporte nacional",
      desc: "Empaque firme o material resistente que soporta trayectos con Servientrega o Interrapidísimo."
    },
    {
      id: "rule-ticket",
      title: "Precio de venta entre $69.900 y $119.900 COP",
      desc: "Rango de compra por impulso en Colombia que además cubre cómodamente el flete."
    },
    {
      id: "rule-confirm",
      title: "Guion de confirmación por WhatsApp listo antes de subir guía",
      desc: "Nunca subas un pedido a Dropi sin que el cliente confirme dirección y valor en efectivo."
    }
  ];

  function formatCOP(amount) {
    var num = Math.round(Number(amount || 0));
    var sign = num < 0 ? "-" : "";
    return sign + "$ " + Math.abs(num).toLocaleString("es-CO");
  }

  function escapeHtml(text) {
    var div = document.createElement("div");
    div.textContent = String(text || "");
    return div.innerHTML;
  }

  /* Tabs */
  function initTabs() {
    var tabGroup = document.getElementById("panel-tabs");
    if (!tabGroup) return;
    tabGroup.addEventListener("change", function (e) {
      if (!e.target || e.target.name !== "panelTab") return;
      var target = e.target.value;
      ["calc", "orders", "scripts", "filter"].forEach(function (name) {
        var el = document.getElementById("section-" + name);
        if (el) {
          el.classList.toggle("is-active", name === target);
        }
      });
    });
  }

  /* Calculadora Dropi */
  function initCalculator() {
    var preset = document.getElementById("calc-preset");
    var priceIn = document.getElementById("calc-price");
    var costIn = document.getElementById("calc-cost");
    var freightIn = document.getElementById("calc-freight");
    var returnIn = document.getElementById("calc-return-rate");
    var adsIn = document.getElementById("calc-ads");

    var resDelivered = document.getElementById("res-delivered");
    var resNet = document.getElementById("res-net");
    var resMargin = document.getElementById("res-margin");
    var resMinPrice = document.getElementById("res-min-price");
    var verdictText = document.getElementById("calc-verdict-text");

    products.forEach(function (p) {
      var opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = p.name;
      preset.appendChild(opt);
    });

    if (products[0]) {
      preset.value = products[0].id;
      priceIn.value = products[0].price;
      costIn.value = products[0].estimatedDropiCost;
      freightIn.value = products[0].estimatedFreight;
    }

    function recalc() {
      var price = Number(priceIn.value || 0);
      var cost = Number(costIn.value || 0);
      var freight = Number(freightIn.value || 0);
      var returnRate = Math.min(80, Math.max(0, Number(returnIn.value || 0))) / 100;
      var ads = Number(adsIn.value || 0);

      var deliveryRate = 1 - returnRate;
      var deliveredProfit = price - cost - freight - ads;
      var returnCost = freight * 1.8;
      var netAvg = (deliveredProfit * deliveryRate) - ((returnCost + ads) * returnRate);
      var marginPct = price > 0 ? (netAvg / price) * 100 : 0;

      var minPrice = 0;
      if (deliveryRate > 0) {
        minPrice = (25000 + ((returnCost + ads) * returnRate)) / deliveryRate + cost + freight + ads;
      }

      resDelivered.textContent = formatCOP(deliveredProfit);
      resDelivered.className = "metric-value tabular " + (deliveredProfit >= 0 ? "is-positive" : "is-negative");

      resNet.textContent = formatCOP(netAvg);
      resNet.className = "metric-value tabular " + (netAvg >= 25000 ? "is-positive" : netAvg < 0 ? "is-negative" : "");

      resMargin.textContent = marginPct.toFixed(1) + "%";
      resMinPrice.textContent = formatCOP(Math.ceil(minPrice / 100) * 100);

      if (netAvg >= 25000) {
        verdictText.textContent = "Rentable para contraentrega. Supera el mínimo recomendado de $25.000 COP libres tras devoluciones.";
      } else if (netAvg > 0) {
        verdictText.textContent = "Margen ajustado. Sube el precio de venta o arma un pack x2 para protegerte ante devoluciones.";
      } else {
        verdictText.textContent = "Pérdida estimada. Con este costo y flete no es viable vender a ese precio.";
      }
    }

    preset.addEventListener("change", function () {
      var p = products.find(function (item) {
        return item.id === preset.value;
      });
      if (!p) return;
      priceIn.value = p.price;
      costIn.value = p.estimatedDropiCost;
      freightIn.value = p.estimatedFreight;
      recalc();
    });

    [priceIn, costIn, freightIn, returnIn, adsIn].forEach(function (input) {
      input.addEventListener("input", recalc);
    });

    recalc();
  }

  /* Pedidos y confirmación */
  function loadOrders() {
    try {
      var data = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
      return Array.isArray(data) ? data : [];
    } catch (e) {
      return [];
    }
  }

  function saveOrders(list) {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(list));
  }

  function renderOrders() {
    var wrap = document.getElementById("orders-table-wrap");
    if (!wrap) return;
    var orders = loadOrders();

    if (orders.length === 0) {
      wrap.innerHTML =
        '<div class="empty-orders">Aún no hay pedidos guardados en este navegador. Cuando un cliente llene el formulario de la tienda o registres uno manual, aparecerá aquí.</div>';
      return;
    }

    var statuses = ["Nuevo", "Confirmado", "Montado en Dropi", "Entregado", "Devuelto"];

    var rows = orders.map(function (o, idx) {
      var dateStr = o.createdAt ? new Date(o.createdAt).toLocaleDateString("es-CO") : "";
      var statusOptions = statuses.map(function (st) {
        return '<option value="' + st + '"' + (o.status === st ? " selected" : "") + ">" + st + "</option>";
      }).join("");

      var confirmMsg =
        "Hola " + o.customerName + ", te escribimos de HogarVivo. Recibimos tu pedido " + o.code +
        " (" + o.productName + " x" + o.quantity + ") por valor de " + formatCOP(o.total) +
        " pago contraentrega para enviar a " + o.city + ", " + o.address +
        ". ¿Nos confirmas si los datos son correctos para despachar?";

      var clientWaUrl = "https://wa.me/57" + encodeURIComponent(o.phone) + "?text=" + encodeURIComponent(confirmMsg);

      return (
        "<tr>" +
          '<td class="tabular"><strong>' + escapeHtml(o.code) + "</strong><br>" + escapeHtml(dateStr) + "</td>" +
          "<td><strong>" + escapeHtml(o.customerName) + "</strong><br>" + escapeHtml(o.phone) + "</td>" +
          "<td>" + escapeHtml(o.city) + ", " + escapeHtml(o.department) + "<br>" + escapeHtml(o.address) +
          (o.reference ? "<br>Ref: " + escapeHtml(o.reference) : "") + "</td>" +
          '<td class="tabular">' + escapeHtml(o.productName) + " (x" + escapeHtml(o.quantity) + ")<br><strong>" + formatCOP(o.total) + "</strong></td>" +
          '<td><select class="status-select js-status-select" data-index="' + idx + '">' + statusOptions + "</select></td>" +
          '<td><div class="row-actions">' +
            '<a class="btn-compact btn-compact-accent" href="' + clientWaUrl + '" target="_blank" rel="noopener noreferrer">WhatsApp cliente</a>' +
            '<button type="button" class="btn-compact js-copy-dropi" data-index="' + idx + '">Copiar Dropi</button>' +
            '<button type="button" class="btn-compact btn-compact-danger js-delete-order" data-index="' + idx + '">Eliminar</button>' +
          "</div></td>" +
        "</tr>"
      );
    }).join("");

    wrap.innerHTML =
      '<table class="orders-table">' +
        "<thead><tr>" +
          "<th>Pedido</th>" +
          "<th>Cliente</th>" +
          "<th>Destino</th>" +
          "<th>Producto y total</th>" +
          "<th>Estado</th>" +
          "<th>Acciones</th>" +
        "</tr></thead>" +
        "<tbody>" + rows + "</tbody>" +
      "</table>";
  }

  function initOrders() {
    var wrap = document.getElementById("orders-table-wrap");
    var toggleManualBtn = document.getElementById("toggle-manual-btn");
    var cancelManualBtn = document.getElementById("cancel-manual-btn");
    var manualBox = document.getElementById("manual-order-box");
    var manualForm = document.getElementById("manual-order-form");
    var exportBtn = document.getElementById("export-csv-btn");
    var mProduct = document.getElementById("m-product");
    var mDept = document.getElementById("m-dept");

    products.forEach(function (p) {
      var opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = p.name;
      mProduct.appendChild(opt);
    });

    (config.departments || []).forEach(function (dept) {
      var opt = document.createElement("option");
      opt.value = dept;
      opt.textContent = dept;
      mDept.appendChild(opt);
    });

    toggleManualBtn.addEventListener("click", function () {
      manualBox.classList.toggle("hidden");
    });

    cancelManualBtn.addEventListener("click", function () {
      manualBox.classList.add("hidden");
    });

    manualForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var p = products.find(function (item) {
        return item.id === mProduct.value;
      }) || products[0];
      var qty = Number(document.getElementById("m-qty").value || 1);
      var total = qty === 2 ? p.pack2Price : p.price;
      var phone = document.getElementById("m-phone").value.replace(/\D/g, "");

      var newOrder = {
        code: "HV-" + Math.floor(1000 + Math.random() * 9000),
        createdAt: new Date().toISOString(),
        productId: p.id,
        productName: p.name,
        quantity: qty,
        total: total,
        customerName: document.getElementById("m-name").value.trim(),
        phone: phone,
        department: mDept.value,
        city: document.getElementById("m-city").value.trim(),
        address: document.getElementById("m-address").value.trim(),
        reference: "",
        status: "Nuevo"
      };

      var list = loadOrders();
      list.unshift(newOrder);
      saveOrders(list);
      manualForm.reset();
      manualBox.classList.add("hidden");
      renderOrders();
    });

    wrap.addEventListener("change", function (e) {
      if (e.target.classList.contains("js-status-select")) {
        var idx = Number(e.target.getAttribute("data-index"));
        var list = loadOrders();
        if (list[idx]) {
          list[idx].status = e.target.value;
          saveOrders(list);
        }
      }
    });

    wrap.addEventListener("click", function (e) {
      var copyBtn = e.target.closest(".js-copy-dropi");
      if (copyBtn) {
        var idx = Number(copyBtn.getAttribute("data-index"));
        var o = loadOrders()[idx];
        if (!o) return;
        var matchedProd = products.find(function (item) {
          return item.id === o.productId;
        });
        var dropiLine = matchedProd && matchedProd.dropiProductId
          ? "Dropi ID: " + matchedProd.dropiProductId + " | SKU: " + (matchedProd.dropiSku || "N/A") + "\n"
          : "";
        var summary =
          "Código: " + o.code + "\n" +
          dropiLine +
          "Nombre: " + o.customerName + "\n" +
          "Teléfono: " + o.phone + "\n" +
          "Departamento: " + o.department + "\n" +
          "Ciudad: " + o.city + "\n" +
          "Dirección: " + o.address + "\n" +
          "Producto: " + o.productName + " x" + o.quantity + "\n" +
          "Valor recaudo: " + o.total;
        navigator.clipboard.writeText(summary).then(function () {
          copyBtn.textContent = "Copiado";
          setTimeout(function () {
            copyBtn.textContent = "Copiar Dropi";
          }, 1800);
        });
        return;
      }

      var delBtn = e.target.closest(".js-delete-order");
      if (delBtn) {
        var dIdx = Number(delBtn.getAttribute("data-index"));
        var list = loadOrders();
        list.splice(dIdx, 1);
        saveOrders(list);
        renderOrders();
      }
    });

    exportBtn.addEventListener("click", function () {
      var orders = loadOrders();
      if (orders.length === 0) return;
      var header = ["Fecha", "Codigo", "Producto", "Cantidad", "TotalCOP", "Nombre", "Celular", "Departamento", "Ciudad", "Direccion", "Referencia", "Estado"];
      var lines = [header.join(",")];
      orders.forEach(function (o) {
        var row = [
          o.createdAt,
          o.code,
          o.productName,
          o.quantity,
          o.total,
          o.customerName,
          o.phone,
          o.department,
          o.city,
          o.address,
          o.reference || "",
          o.status
        ].map(function (val) {
          return '"' + String(val || "").replace(/"/g, '""') + '"';
        });
        lines.push(row.join(","));
      });
      var blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "pedidos-hogarvivo.csv";
      a.click();
      URL.revokeObjectURL(url);
    });

    document.querySelectorAll(".js-copy-target").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var el = document.getElementById(btn.getAttribute("data-target"));
        if (!el) return;
        navigator.clipboard.writeText(el.textContent).then(function () {
          btn.textContent = "Mensaje copiado";
          setTimeout(function () {
            btn.textContent = "Copiar mensaje";
          }, 1800);
        });
      });
    });

    renderOrders();
  }

  /* Guiones TikTok y Marketplace */
  function initScripts() {
    var sel = document.getElementById("script-product-select");
    var mpTitle = document.getElementById("mp-title");
    var mpDesc = document.getElementById("mp-desc");
    var ttScript = document.getElementById("tt-script");
    var dropiNote = document.getElementById("dropi-note-text");
    var copyMpBtn = document.getElementById("copy-mp-btn");
    var copyTtBtn = document.getElementById("copy-tt-btn");

    products.forEach(function (p) {
      var opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = p.name;
      sel.appendChild(opt);
    });

    function renderSelected() {
      var p = products.find(function (item) {
        return item.id === sel.value;
      }) || products[0];
      if (!p) return;
      mpTitle.value = p.marketplaceCopy ? p.marketplaceCopy.title : p.name;
      mpDesc.textContent = p.marketplaceCopy ? p.marketplaceCopy.description : "";
      ttScript.textContent = p.tiktokScript || "";
      if (p.dropiProductId) {
        dropiNote.textContent =
          "Dropi ID: " + p.dropiProductId +
          " | SKU: " + (p.dropiSku || "N/A") +
          " | Proveedor: " + p.dropiSupplierId +
          " | Stock verificado: " + p.dropiStock +
          " | Costo Dropi: " + formatCOP(p.estimatedDropiCost) + " COP";
      } else {
        dropiNote.textContent = p.dropiSkuNote || "";
      }
    }

    sel.addEventListener("change", renderSelected);

    copyMpBtn.addEventListener("click", function () {
      var txt = mpTitle.value + "\n\n" + mpDesc.textContent;
      navigator.clipboard.writeText(txt).then(function () {
        copyMpBtn.textContent = "Anuncio copiado";
        setTimeout(function () {
          copyMpBtn.textContent = "Copiar anuncio completo";
        }, 1800);
      });
    });

    copyTtBtn.addEventListener("click", function () {
      navigator.clipboard.writeText(ttScript.textContent).then(function () {
        copyTtBtn.textContent = "Guion copiado";
        setTimeout(function () {
          copyTtBtn.textContent = "Copiar guion de video";
        }, 1800);
      });
    });

    renderSelected();
  }

  /* Checklist filtro producto ganador */
  function initChecklist() {
    var container = document.getElementById("winner-checklist");
    if (!container) return;

    var saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(CHECKLIST_KEY) || "{}");
    } catch (e) {
      saved = {};
    }

    container.innerHTML = CHECKLIST_RULES.map(function (rule) {
      var checked = saved[rule.id] ? " checked" : "";
      return (
        '<label class="checklist-item">' +
          '<input type="checkbox" data-rule-id="' + escapeHtml(rule.id) + '"' + checked + ">" +
          "<div>" +
            "<strong>" + escapeHtml(rule.title) + "</strong>" +
            "<span>" + escapeHtml(rule.desc) + "</span>" +
          "</div>" +
        "</label>"
      );
    }).join("");

    container.addEventListener("change", function (e) {
      if (e.target && e.target.type === "checkbox") {
        saved[e.target.getAttribute("data-rule-id")] = e.target.checked;
        localStorage.setItem(CHECKLIST_KEY, JSON.stringify(saved));
      }
    });
  }

  initTabs();
  initCalculator();
  initOrders();
  initScripts();
  initChecklist();
})();
