/**
 * Google Apps Script gratuito para registrar automáticamente cada pedido de HogarVivo
 * en una hoja de Google Sheets ($0/mes).
 *
 * Pasos para activarlo:
 * 1. Crea una hoja nueva en Google Sheets (https://sheets.new).
 * 2. Ve a Extensiones > Apps Script.
 * 3. Borra el código que aparece por defecto y pega todo este archivo.
 * 4. Haz clic en Implementar > Nueva implementación > Tipo: Aplicación web.
 * 5. Ejecutar como: "Yo" | Quién tiene acceso: "Cualquier persona".
 * 6. Copia la URL generada y pégala en data/config.js dentro de googleSheetsWebhookUrl.
 */
function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];

    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        "Fecha",
        "Codigo",
        "Producto",
        "Cantidad",
        "TotalCOP",
        "Nombre",
        "Celular",
        "Departamento",
        "Ciudad",
        "Direccion",
        "Referencia",
        "Estado"
      ]);
    }

    var raw = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    var data = JSON.parse(raw);

    sheet.appendRow([
      data.createdAt || new Date().toISOString(),
      data.code || "",
      data.productName || "",
      data.quantity || 1,
      data.total || 0,
      data.customerName || "",
      data.phone || "",
      data.department || "",
      data.city || "",
      data.address || "",
      data.reference || "",
      data.status || "Nuevo"
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
