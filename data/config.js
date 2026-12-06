/*
 * Configuración central de HogarVivo.
 * Modifica este archivo para cambiar tu número de WhatsApp o conectar Google Sheets gratis.
 */
window.HOGARVIVO_CONFIG = {
  brandName: "HogarVivo",
  whatsappNumber: "573152587012",
  whatsappDisplay: "+57 315 258 7012",
  country: "Colombia",
  currency: "COP",
  shippingLabel: "Envío gratis contraentrega a todo Colombia",
  deliveryWindow: "2 a 5 días hábiles",
  /*
   * Automatización gratuita con Google Sheets:
   * 1. Crea una hoja en Google Sheets y abre Extensiones > Apps Script.
   * 2. Pega el código de scripts/google-sheets-webhook.gs y publícalo como "Aplicación web" (Acceso: Cualquier persona).
   * 3. Pega aquí la URL generada entre comillas. Mientras esté vacía, los pedidos se guardan en este navegador y van directo a WhatsApp.
   */
  googleSheetsWebhookUrl: "",
  departments: [
    "Amazonas",
    "Antioquia",
    "Arauca",
    "Atlántico",
    "Bogotá D.C.",
    "Bolívar",
    "Boyacá",
    "Caldas",
    "Caquetá",
    "Casanare",
    "Cauca",
    "Cesar",
    "Chocó",
    "Córdoba",
    "Cundinamarca",
    "Guainía",
    "Guaviare",
    "Huila",
    "La Guajira",
    "Magdalena",
    "Meta",
    "Nariño",
    "Norte de Santander",
    "Putumayo",
    "Quindío",
    "Risaralda",
    "San Andrés y Providencia",
    "Santander",
    "Sucre",
    "Tolima",
    "Valle del Cauca",
    "Vaupés",
    "Vichada"
  ]
};
