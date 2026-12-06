# Guía de Inicio \$0 MXN/COP: HogarVivo + Dropi Colombia

Todo este proyecto funciona con **\$0 de inversión mensual**: sin pagar Shopify, sin servidor y sin pauta publicitaria.

---

## 1. Regístrate gratis en Dropi Colombia y valida 2 productos
1. Crea tu cuenta gratuita en **Dropi Colombia** (`dropi.co`).
2. Antes de ofrecer cualquier producto, abre [panel.html](panel.html) en tu navegador (pestaña **Filtro Producto Ganador**) y verifica las 7 reglas clave.
3. Busca en Dropi proveedores con **buena calificación** y **stock estable (> 30 unidades)** en el nicho Hogar y Cocina.
4. Usa la **Calculadora Dropi** dentro de [panel.html](panel.html) para validar tu precio real:
   - Toma el costo del proveedor en Dropi + flete estimado (aprox. `\$16.500` COP) y simula un `15%` de devolución.
   - Asegura que tu **ganancia neta real promedio** sea igual o superior a **\$25.000 COP**.

---

## 2. Reemplaza los productos de ejemplo por tus productos reales de Dropi
1. Abre [data/products.js](data/products.js).
2. Cambia `name`, `price`, `pack2Price`, `estimatedDropiCost`, `shortBenefit` y `specs` por los productos reales que encontraste en Dropi.
3. Si subes fotos reales del proveedor, guárdalas en `assets/images/` y actualiza la propiedad `image` en `data/products.js`.
4. Si quieres cambiar el número de WhatsApp o nombre de tienda en el futuro, edita [data/config.js](data/config.js).

---

## 3. Publica la tienda gratis en Internet (2 minutos, \$0/mes)
Tienes dos opciones 100% gratuitas:

### Opción A: Netlify Drop (la más rápida, sin instalar nada)
1. Entra a `https://app.netlify.com/drop` con cuenta gratuita.
2. Arrastra la carpeta completa `hogarvivo` al navegador.
3. En 10 segundos obtienes tu enlace público (ej. `hogarvivo-co.netlify.app`) listo para pegar en TikTok, Instagram y WhatsApp.

### Opción B: GitHub Pages
1. Crea un repositorio público en GitHub y sube todos los archivos de `hogarvivo`.
2. Ve a **Settings > Pages > Branch: main** y guarda.
3. Tu tienda quedará en línea gratis sin vencimiento.

---

## 4. Activa el registro automático en Google Sheets (Opcional, \$0/mes)
Por defecto cada pedido se guarda en el navegador (`panel.html`) y abre WhatsApp con el resumen listo para copiar a Dropi. Si quieres respaldo automático en la nube:
1. Crea una hoja nueva en Google Sheets (`sheets.new`).
2. Haz clic en **Extensiones > Apps Script**.
3. Pega el contenido de [scripts/google-sheets-webhook.gs](scripts/google-sheets-webhook.gs).
4. Haz clic en **Implementar > Nueva implementación > Aplicación web** (acceso: **Cualquier persona**).
5. Copia la URL generada y pégala en `googleSheetsWebhookUrl` dentro de [data/config.js](data/config.js).

---

## 5. Rutina diaria sin pagar anuncios (\$0 tráfico orgánico)
1. **Facebook Marketplace (ventas desde el día 1):**
   - Entra a [panel.html](panel.html) > **Guiones TikTok y Marketplace**.
   - Copia el título y la descripción de tu producto y publícalo en Marketplace de tu ciudad (luego rota ciudades principales: Bogotá, Medellín, Cali, Barranquilla).
   - Responde rápido pasando el enlace de tu tienda o tomando los datos ahí mismo.
2. **TikTok e Instagram Reels (1 video corto al día):**
   - Usa los guiones de 25 segundos del panel. Muestra el problema en los primeros 3 segundos y la solución funcionando en vivo.
   - Coloca el enlace de tu tienda en la biografía y menciona que **pagan al recibir en toda Colombia**.
3. **Regla de oro anti-devoluciones (OBLIGATORIA):**
   - Nunca montes una guía en Dropi sin confirmar primero por WhatsApp.
   - En [panel.html](panel.html) > **Pedidos y confirmación WhatsApp**, haz clic en **WhatsApp cliente** para enviar el mensaje de confirmación de dirección y valor en efectivo antes de despachar.
