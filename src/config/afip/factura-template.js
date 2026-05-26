module.exports = {
  pageSize: "A4",
  pageOrientation: "portrait",
  pageMargins: [20, 20, 20, 20],
  styles: {
    textLg: { fontSize: 30 },
    textCenter: { alignment: "center" },
    textRight: { alignment: "right" },
    bold: { bold: true },
    tableHeader: { fillColor: "#c0c0c0", bold: true, alignment: "center" },
    billType: { fontSize: 40, bold: true, alignment: "center" }
  },
  defaultStyle: { font: "Helvetica", fontSize: 13 },
  content: [
    {
      table: {
        widths: ["50%", "50%"],
        body: [
          [
            {
              stack: [
                {
                  text: "{{tipo}}",
                  style: ["billType"],
                  absolutePosition: { x: 250, y: 20 },
                  canvas: [{ type: "rect", x: -30, y: -10, w: 60, h: 50, lineWidth: 1 }]
                },
                { text: "{{empresa}}", style: ["textLg", "textCenter"], margin: [0, 10, 0, 0] },
                { text: [{ text: "Razón social: ", style: "bold" }, "{{razonSocial}}"], margin: [10, 0, 0, 0] },
                { text: [{ text: "Domicilio Comercial: ", style: "bold" }, "{{domicilio}}"], margin: [10, 0, 0, 0] },
                { text: [{ text: "Condición Frente al IVA: ", style: "bold" }, "{{condicionIVA}}"], margin: [10, 0, 0, 0] }
              ],
              border: [false, false, false, true]
            },
            {
              stack: [
                { text: "Factura", style: ["textLg"] },
                {
                  columns: [
                    { text: [{ text: "Punto de Venta: ", style: "bold" }, "{{puntoVenta}}"], width: "50%" },
                    { text: [{ text: "Comp. Nro: ", style: "bold" }, "{{numero}}"], width: "50%" }
                  ]
                },
                { text: [{ text: "Fecha de Emisión: ", style: "bold" }, "{{fecha}}"] },
                { text: [{ text: "CUIT: ", style: "bold" }, "{{cuit}}"] },
                { text: [{ text: "Ingresos Brutos: ", style: "bold" }, "{{iibb}}"] },
                { text: [{ text: "Fecha de Inicio de Actividades: ", style: "bold" }, "{{inicioActividades}}"] }
              ],
              margin: [60, 10, 0, 0],
              border: [false, false, false, true]
            }
          ]
        ]
      },
      layout: {
        hLineWidth: function (i, node) { return i === 1 ? 1 : 0; },
        vLineWidth: function (i, node) { return 0; }
      }
    },
    {
      table: {
        widths: ["*"],
        body: [
          [
            {
              stack: [
                {
                  columns: [
                    { text: [{ text: "CUIL/CUIT: ", style: "bold" }, "{{clienteCUIT}}"], width: "50%" },
                    { text: [{ text: "Apellido y Nombre / Razón social: ", style: "bold" }, "{{clienteNombre}}"], width: "50%" }
                  ]
                },
                {
                  columns: [
                    { text: [{ text: "Condición Frente al IVA: ", style: "bold" }, "{{clienteCondIVA}}"], width: "50%" },
                    { text: [{ text: "Domicilio: ", style: "bold" }, "{{clienteDomicilio}}"], width: "50%" }
                  ]
                },
                { text: [{ text: "Condición de venta: ", style: "bold" }, "{{condicionVenta}}"] }
              ],
              margin: [10, 5, 10, 13],
              border: [true, true, true, true]
            }
          ]
        ]
      },
      layout: {
        hLineWidth: function (i, node) { return 1; },
        vLineWidth: function (i, node) { return 1; }
      }
    },
    {
      table: {
        widths: ["12.5%", "25%", "12.5%", "12.5%", "12.5%", "12.5%", "12.5%", "12.5%"],
        body: [
          [
            { text: "Código", style: "tableHeader" },
            { text: "Producto / Servicio", style: "tableHeader" },
            { text: "Cantidad", style: "tableHeader" },
            { text: "U. Medida", style: "tableHeader" },
            { text: "Precio Unit.", style: "tableHeader" },
            { text: "% Bonif.", style: "tableHeader" },
            { text: "Imp. Bonif.", style: "tableHeader" },
            { text: "Subtotal", style: "tableHeader" }
          ],
          "{{#each productos:producto}}",
          [
            "{{producto.codigo}}",
            "{{producto.descripcion}}",
            "{{producto.cantidad}}",
            "Unidad",
            "{{producto.precioUnit}}",
            "{{producto.bonif}}",
            "{{producto.impBonif}}",
            "{{producto.subtotal}}"
          ],
          "{{/each}}"
        ]
      },
      layout: {
        hLineWidth: function (i, node) { return i === 0 || i === 1 ? 1 : 0.5; },
        vLineWidth: function (i, node) { return 0; }
      }
    },
    {
      table: {
        widths: ["83.333%", "16.667%"],
        body: [
          [
            { text: "Subtotal: $", style: ["textRight", "bold"] },
            { text: "{{subtotal}}", style: ["textRight", "bold"] }
          ],
          [
            { text: "Importe Otros Tributos: $", style: ["textRight", "bold"] },
            { text: "{{otrosTributos}}", style: ["textRight", "bold"] }
          ],
          [
            { text: "Importe IVA (21%): $", style: ["textRight", "bold"] },
            { text: "{{importeIVA}}", style: ["textRight", "bold"] }
          ],
          [
            { text: "Importe total: $", style: ["textRight", "bold"] },
            { text: "{{total}}", style: ["textRight", "bold"] }
          ]
        ]
      },
      layout: {
        hLineWidth: function (i, node) { return 2; },
        vLineWidth: function (i, node) { return 2; }
      }
    },
    {
      table: {
        widths: ["50%", "50%"],
        body: [
          [
            {
              image: "{{qrBase64}}",
              width: 100,
              margin: [10, 10, 10, 10]
            },
            {
              stack: [
                {
                  text: [{ text: "CAE Nº: ", style: "bold" }, "{{cae}}"],
                  style: "textRight",
                  margin: [0, 10, 10, 5]
                },
                {
                  text: [{ text: "Fecha de Vto. de CAE: ", style: "bold" }, "{{caeVto}}"],
                  style: "textRight",
                  margin: [0, 0, 10, 0]
                }
              ]
            }
          ]
        ]
      },
      layout: {
        hLineWidth: function (i, node) { return 0; },
        vLineWidth: function (i, node) { return 0; }
      }
    }
  ]
};