import {
  Document,
  Page,
  Text,
  View,
  Image,
  Font,
  StyleSheet,
} from "@react-pdf/renderer";
import type { Cotizacion, CotizacionServicio } from "@aragon/lib/types";

// ---------------------------------------------------------------------------
// Font Registration — Montserrat & Inter from Google Fonts CDN
// ---------------------------------------------------------------------------

Font.register({
  family: "Montserrat",
  fonts: [
    {
      src: "https://fonts.gstatic.com/s/montserrat/v29/JTUHjIg1_i6t8kCHKm4532VJOt5-QNFgpCtr6Hw5aXp-p7K4KLg.ttf",
      fontWeight: 400,
    },
    {
      src: "https://fonts.gstatic.com/s/montserrat/v29/JTUHjIg1_i6t8kCHKm4532VJOt5-QNFgpCu173w5aXp-p7K4KLg.ttf",
      fontWeight: 600,
    },
    {
      src: "https://fonts.gstatic.com/s/montserrat/v29/JTUHjIg1_i6t8kCHKm4532VJOt5-QNFgpCvr73w5aXp-p7K4KLg.ttf",
      fontWeight: 700,
    },
    {
      src: "https://fonts.gstatic.com/s/montserrat/v29/JTUHjIg1_i6t8kCHKm4532VJOt5-QNFgpCvC73w5aXp-p7K4KLg.ttf",
      fontWeight: 800,
    },
  ],
});

Font.register({
  family: "Inter",
  fonts: [
    {
      src: "https://fonts.gstatic.com/s/inter/v18/UcCo3FwrK3iLTcviYwYZ90OcXJkz-UMF6VhvzME.ttf",
      fontWeight: 400,
    },
    {
      src: "https://fonts.gstatic.com/s/inter/v18/UcCo3FwrK3iLTcviYwYZ90OcXJkzg0QF6VhvzME.ttf",
      fontWeight: 500,
    },
    {
      src: "https://fonts.gstatic.com/s/inter/v18/UcCo3FwrK3iLTcviYwYZ90OcXJkzb0MF6VhvzME.ttf",
      fontWeight: 600,
    },
    {
      src: "https://fonts.gstatic.com/s/inter/v18/UcCo3FwrK3iLTcviYwYZ90OcXJkzQEMF6VhvzME.ttf",
      fontWeight: 700,
    },
  ],
});

// Disable hyphenation for cleaner look
Font.registerHyphenationCallback((word) => [word]);

// ---------------------------------------------------------------------------
// Brand Colors
// ---------------------------------------------------------------------------

const COLORS = {
  azulAragon: "#0A2342",
  grisAsfalto: "#2D3134",
  plataMetalico: "#8C9398",
  plataClaro: "#D0D5DA",
  verde: "#0A7E42",
  white: "#FFFFFF",
  tableStripe: "#F4F6F8",
  tableBorder: "#E2E6EA",
  lightBg: "#F8F9FA",
};

// ---------------------------------------------------------------------------
// Utilities (self-contained — no imports from lib/utils since react-pdf
// bundles independently)
// ---------------------------------------------------------------------------

function formatMoneda(amount: number): string {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    minimumFractionDigits: 2,
  }).format(amount);
}

const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

function formatFechaLarga(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;
}

function calcularVigencia(iso: string, dias: number): string {
  const d = new Date(iso);
  d.setDate(d.getDate() + dias);
  return `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

const s = StyleSheet.create({
  page: {
    fontFamily: "Inter",
    fontSize: 9,
    color: COLORS.grisAsfalto,
    paddingBottom: 70, // space for footer
  },

  // ── Header ───────────────────────────────────────────────────────────
  headerBar: {
    backgroundColor: COLORS.azulAragon,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 36,
    paddingVertical: 18,
  },
  headerLogo: {
    width: 140,
    objectFit: "contain" as const,
  },
  headerRight: {
    alignItems: "flex-end",
    gap: 3,
  },
  headerBadge: {
    backgroundColor: COLORS.verde,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 3,
    marginBottom: 6,
  },
  headerBadgeText: {
    fontFamily: "Montserrat",
    fontWeight: 800,
    fontSize: 13,
    color: COLORS.white,
    letterSpacing: 3,
  },
  headerContactText: {
    fontFamily: "Inter",
    fontWeight: 400,
    fontSize: 7.5,
    color: COLORS.plataClaro,
  },

  // ── Accent Line ──────────────────────────────────────────────────────
  accentLine: {
    height: 3,
    backgroundColor: COLORS.verde,
  },

  // ── Info Row ─────────────────────────────────────────────────────────
  infoSection: {
    flexDirection: "row",
    marginHorizontal: 36,
    marginTop: 20,
    marginBottom: 16,
    gap: 20,
  },
  infoBox: {
    flex: 1,
    backgroundColor: COLORS.lightBg,
    borderRadius: 4,
    padding: 14,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.azulAragon,
  },
  infoBoxClient: {
    flex: 1,
    backgroundColor: COLORS.lightBg,
    borderRadius: 4,
    padding: 14,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.verde,
  },
  infoLabel: {
    fontFamily: "Montserrat",
    fontWeight: 700,
    fontSize: 7,
    color: COLORS.plataMetalico,
    letterSpacing: 1.5,
    textTransform: "uppercase" as const,
    marginBottom: 4,
  },
  infoValue: {
    fontFamily: "Inter",
    fontWeight: 500,
    fontSize: 9.5,
    color: COLORS.grisAsfalto,
    marginBottom: 2,
  },
  infoValueSmall: {
    fontFamily: "Inter",
    fontWeight: 400,
    fontSize: 8,
    color: COLORS.plataMetalico,
  },

  // ── Section Heading ──────────────────────────────────────────────────
  sectionHeading: {
    fontFamily: "Montserrat",
    fontWeight: 800,
    fontSize: 10,
    color: COLORS.azulAragon,
    letterSpacing: 1.5,
    textTransform: "uppercase" as const,
    marginHorizontal: 36,
    marginTop: 14,
    marginBottom: 8,
  },
  sectionDivider: {
    height: 1,
    backgroundColor: COLORS.plataClaro,
    marginHorizontal: 36,
    marginBottom: 10,
  },

  // ── Table ────────────────────────────────────────────────────────────
  tableContainer: {
    marginHorizontal: 36,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.tableBorder,
    overflow: "hidden",
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: COLORS.azulAragon,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  tableHeaderText: {
    fontFamily: "Montserrat",
    fontWeight: 700,
    fontSize: 7.5,
    color: COLORS.white,
    letterSpacing: 0.8,
    textTransform: "uppercase" as const,
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.tableBorder,
  },
  tableRowStriped: {
    flexDirection: "row",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.tableBorder,
    backgroundColor: COLORS.tableStripe,
  },
  tableCell: {
    fontFamily: "Inter",
    fontWeight: 400,
    fontSize: 8.5,
    color: COLORS.grisAsfalto,
  },
  tableCellBold: {
    fontFamily: "Inter",
    fontWeight: 600,
    fontSize: 8.5,
    color: COLORS.grisAsfalto,
  },

  // Column widths
  colNo: { width: "6%" },
  colRuta: { width: "32%" },
  colUnidad: { width: "18%" },
  colFlete: { width: "16%", textAlign: "right" as const },
  colIVA: { width: "14%", textAlign: "right" as const },
  colTotal: { width: "14%", textAlign: "right" as const },

  // ── Totals ───────────────────────────────────────────────────────────
  totalsContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginHorizontal: 36,
    marginTop: 10,
    marginBottom: 6,
  },
  totalsBox: {
    width: 220,
    borderRadius: 4,
    overflow: "hidden",
  },
  totalsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
  totalsRowFinal: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: COLORS.azulAragon,
    borderRadius: 3,
  },
  totalsLabel: {
    fontFamily: "Inter",
    fontWeight: 500,
    fontSize: 9,
    color: COLORS.plataMetalico,
  },
  totalsValue: {
    fontFamily: "Inter",
    fontWeight: 600,
    fontSize: 9,
    color: COLORS.grisAsfalto,
  },
  totalsFinalLabel: {
    fontFamily: "Montserrat",
    fontWeight: 700,
    fontSize: 10,
    color: COLORS.white,
  },
  totalsFinalValue: {
    fontFamily: "Montserrat",
    fontWeight: 800,
    fontSize: 12,
    color: COLORS.white,
  },

  // ── Includes / Conditions ────────────────────────────────────────────
  twoCol: {
    flexDirection: "row",
    marginHorizontal: 36,
    gap: 20,
    marginTop: 4,
  },
  twoColChild: {
    flex: 1,
  },
  checkItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 4,
    paddingLeft: 4,
  },
  checkMark: {
    fontFamily: "Montserrat",
    fontWeight: 800,
    fontSize: 9,
    color: COLORS.verde,
    marginRight: 6,
    marginTop: -0.5,
  },
  checkText: {
    fontFamily: "Inter",
    fontWeight: 400,
    fontSize: 8,
    color: COLORS.grisAsfalto,
    flex: 1,
  },
  conditionItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 4,
    paddingLeft: 4,
  },
  conditionBullet: {
    fontFamily: "Inter",
    fontWeight: 700,
    fontSize: 8,
    color: COLORS.azulAragon,
    marginRight: 6,
  },
  conditionText: {
    fontFamily: "Inter",
    fontWeight: 400,
    fontSize: 8,
    color: COLORS.grisAsfalto,
    flex: 1,
  },

  // ── CTA ──────────────────────────────────────────────────────────────
  ctaSection: {
    marginHorizontal: 36,
    marginTop: 16,
    backgroundColor: COLORS.azulAragon,
    borderRadius: 5,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  ctaLeft: {
    flex: 1,
  },
  ctaHeading: {
    fontFamily: "Montserrat",
    fontWeight: 800,
    fontSize: 11,
    color: COLORS.white,
    letterSpacing: 1,
    marginBottom: 4,
  },
  ctaSubtext: {
    fontFamily: "Inter",
    fontWeight: 400,
    fontSize: 8,
    color: COLORS.plataClaro,
  },
  ctaRight: {
    alignItems: "flex-end",
    gap: 3,
  },
  ctaContact: {
    fontFamily: "Inter",
    fontWeight: 500,
    fontSize: 8.5,
    color: COLORS.white,
  },
  ctaContactLabel: {
    fontFamily: "Montserrat",
    fontWeight: 700,
    fontSize: 6.5,
    color: COLORS.plataMetalico,
    letterSpacing: 1,
    textTransform: "uppercase" as const,
    marginTop: 4,
  },

  // ── Footer ───────────────────────────────────────────────────────────
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingVertical: 12,
    paddingHorizontal: 36,
    borderTopWidth: 1,
    borderTopColor: COLORS.plataClaro,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  footerTagline: {
    fontFamily: "Montserrat",
    fontWeight: 700,
    fontSize: 7,
    color: COLORS.azulAragon,
    letterSpacing: 1.5,
    textTransform: "uppercase" as const,
  },
  footerRfc: {
    fontFamily: "Inter",
    fontWeight: 400,
    fontSize: 7,
    color: COLORS.plataMetalico,
  },
  footerPage: {
    fontFamily: "Inter",
    fontWeight: 400,
    fontSize: 7,
    color: COLORS.plataMetalico,
  },

  // ── Notes ────────────────────────────────────────────────────────────
  notesBox: {
    marginHorizontal: 36,
    marginTop: 10,
    padding: 12,
    backgroundColor: COLORS.lightBg,
    borderRadius: 4,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.plataMetalico,
  },
  notesLabel: {
    fontFamily: "Montserrat",
    fontWeight: 700,
    fontSize: 7,
    color: COLORS.plataMetalico,
    letterSpacing: 1,
    textTransform: "uppercase" as const,
    marginBottom: 3,
  },
  notesText: {
    fontFamily: "Inter",
    fontWeight: 400,
    fontSize: 8,
    color: COLORS.grisAsfalto,
    lineHeight: 1.5,
  },
});

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function CheckItem({ text }: { text: string }) {
  return (
    <View style={s.checkItem}>
      <Text style={s.checkMark}>✓</Text>
      <Text style={s.checkText}>{text}</Text>
    </View>
  );
}

function ConditionItem({ text }: { text: string }) {
  return (
    <View style={s.conditionItem}>
      <Text style={s.conditionBullet}>•</Text>
      <Text style={s.conditionText}>{text}</Text>
    </View>
  );
}

function TableHeaderCell({
  text,
  style,
}: {
  text: string;
  style: ReturnType<typeof StyleSheet.create>[string];
}) {
  return (
    <View style={style}>
      <Text style={s.tableHeaderText}>{text}</Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main Document Component
// ---------------------------------------------------------------------------

interface CotizacionPDFProps {
  cotizacion: Cotizacion;
}

export function CotizacionPDFDocument({ cotizacion }: CotizacionPDFProps) {
  const servicios = cotizacion.servicios ?? [];
  const logoSrc =
    typeof window !== "undefined"
      ? `${window.location.origin}/logo-aragon-neg.png`
      : "/logo-aragon-neg.png";

  return (
    <Document
      title={`Cotización ${cotizacion.folio}`}
      author="Transportes Aragón"
      subject={`Cotización para ${cotizacion.cliente_nombre}`}
    >
      <Page size="LETTER" style={s.page}>
        {/* ═══════════════════════════════════════════════════════════════
            1. HEADER
        ═══════════════════════════════════════════════════════════════ */}
        <View style={s.headerBar}>
          <Image src={logoSrc} style={s.headerLogo} />
          <View style={s.headerRight}>
            <View style={s.headerBadge}>
              <Text style={s.headerBadgeText}>COTIZACIÓN</Text>
            </View>
            <Text style={s.headerContactText}>
              ventas@transportesaragon.com
            </Text>
            <Text style={s.headerContactText}>+52 (614) 123-4567</Text>
          </View>
        </View>
        <View style={s.accentLine} />

        {/* ═══════════════════════════════════════════════════════════════
            2. QUOTE INFO + CLIENT INFO
        ═══════════════════════════════════════════════════════════════ */}
        <View style={s.infoSection}>
          {/* Cotización Info */}
          <View style={s.infoBox}>
            <Text style={s.infoLabel}>Datos de Cotización</Text>
            <Text style={s.infoValue}>Folio: {cotizacion.folio}</Text>
            <Text style={s.infoValue}>
              Fecha: {formatFechaLarga(cotizacion.fecha_creacion)}
            </Text>
            <Text style={s.infoValueSmall}>
              Vigencia hasta:{" "}
              {calcularVigencia(
                cotizacion.fecha_creacion,
                cotizacion.vigencia_dias
              )}
            </Text>
          </View>

          {/* Client Info */}
          <View style={s.infoBoxClient}>
            <Text style={s.infoLabel}>Cliente</Text>
            <Text style={s.infoValue}>{cotizacion.cliente_nombre}</Text>
            {cotizacion.cliente_empresa && (
              <Text style={s.infoValue}>{cotizacion.cliente_empresa}</Text>
            )}
            {cotizacion.cliente_rfc && (
              <Text style={s.infoValueSmall}>
                RFC: {cotizacion.cliente_rfc}
              </Text>
            )}
            {cotizacion.cliente_email && (
              <Text style={s.infoValueSmall}>
                {cotizacion.cliente_email}
              </Text>
            )}
            {cotizacion.cliente_telefono && (
              <Text style={s.infoValueSmall}>
                Tel: {cotizacion.cliente_telefono}
              </Text>
            )}
          </View>
        </View>

        {/* ═══════════════════════════════════════════════════════════════
            3. SERVICES TABLE
        ═══════════════════════════════════════════════════════════════ */}
        <Text style={s.sectionHeading}>Servicios Cotizados</Text>
        <View style={s.sectionDivider} />

        <View style={s.tableContainer}>
          {/* Table Header */}
          <View style={s.tableHeader}>
            <TableHeaderCell text="No." style={s.colNo} />
            <TableHeaderCell text="Ruta (Origen → Destino)" style={s.colRuta} />
            <TableHeaderCell text="Tipo Unidad" style={s.colUnidad} />
            <TableHeaderCell text="Flete" style={s.colFlete} />
            <TableHeaderCell text="IVA (16%)" style={s.colIVA} />
            <TableHeaderCell text="Total" style={s.colTotal} />
          </View>

          {/* Table Rows */}
          {servicios.map((srv: CotizacionServicio, idx: number) => {
            const iva = Math.round(srv.precio_flete * 0.16 * 100) / 100;
            const total = srv.precio_flete + iva;
            const rowStyle = idx % 2 === 1 ? s.tableRowStriped : s.tableRow;

            return (
              <View style={rowStyle} key={srv.id}>
                <View style={s.colNo}>
                  <Text style={s.tableCell}>{idx + 1}</Text>
                </View>
                <View style={s.colRuta}>
                  <Text style={s.tableCellBold}>
                    {srv.origen} → {srv.destino}
                  </Text>
                  {srv.descripcion && (
                    <Text
                      style={{
                        ...s.tableCell,
                        fontSize: 7,
                        color: COLORS.plataMetalico,
                        marginTop: 2,
                      }}
                    >
                      {srv.descripcion}
                    </Text>
                  )}
                </View>
                <View style={s.colUnidad}>
                  <Text style={s.tableCell}>{srv.tipo_unidad}</Text>
                </View>
                <View style={s.colFlete}>
                  <Text style={s.tableCell}>
                    {formatMoneda(srv.precio_flete)}
                  </Text>
                </View>
                <View style={s.colIVA}>
                  <Text style={s.tableCell}>{formatMoneda(iva)}</Text>
                </View>
                <View style={s.colTotal}>
                  <Text style={s.tableCellBold}>{formatMoneda(total)}</Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* ── Totals ──────────────────────────────────────────────────── */}
        <View style={s.totalsContainer}>
          <View style={s.totalsBox}>
            <View style={s.totalsRow}>
              <Text style={s.totalsLabel}>Subtotal</Text>
              <Text style={s.totalsValue}>
                {formatMoneda(cotizacion.subtotal)}
              </Text>
            </View>
            <View style={s.totalsRow}>
              <Text style={s.totalsLabel}>IVA (16%)</Text>
              <Text style={s.totalsValue}>
                {formatMoneda(cotizacion.iva)}
              </Text>
            </View>
            <View style={s.totalsRowFinal}>
              <Text style={s.totalsFinalLabel}>TOTAL</Text>
              <Text style={s.totalsFinalValue}>
                {formatMoneda(cotizacion.total)} MXN
              </Text>
            </View>
          </View>
        </View>

        {/* ── Notes (optional) ────────────────────────────────────────── */}
        {cotizacion.notas && (
          <View style={s.notesBox}>
            <Text style={s.notesLabel}>Observaciones</Text>
            <Text style={s.notesText}>{cotizacion.notas}</Text>
          </View>
        )}

        {/* ═══════════════════════════════════════════════════════════════
            4. EL SERVICIO INCLUYE + 5. CONDICIONES COMERCIALES
        ═══════════════════════════════════════════════════════════════ */}
        <View style={s.twoCol}>
          {/* Left — El Servicio Incluye */}
          <View style={s.twoColChild}>
            <Text style={s.sectionHeading}>El Servicio Incluye</Text>
            <View style={s.sectionDivider} />
            <CheckItem text="Seguro de carga durante el trayecto" />
            <CheckItem text="Rastreo satelital en tiempo real (GPS)" />
            <CheckItem text="Operador capacitado y documentado" />
            <CheckItem text="Unidad en óptimas condiciones mecánicas" />
            <CheckItem text="Carta porte y documentación fiscal vigente" />
            <CheckItem text="Atención personalizada 24/7" />
          </View>

          {/* Right — Condiciones Comerciales */}
          <View style={s.twoColChild}>
            <Text style={s.sectionHeading}>Condiciones Comerciales</Text>
            <View style={s.sectionDivider} />
            <ConditionItem text="Precios expresados en Moneda Nacional (MXN) antes de IVA, salvo indicación." />
            <ConditionItem text="Forma de pago: transferencia bancaria o depósito." />
            <ConditionItem text="Pago a crédito sujeto a aprobación (plazo máximo 30 días)." />
            <ConditionItem text={`Vigencia de esta cotización: ${cotizacion.vigencia_dias} días naturales.`} />
            <ConditionItem text="Precios sujetos a cambio sin previo aviso posterior a la vigencia." />
            <ConditionItem text="Tiempos de tránsito estimados, sujetos a condiciones de ruta." />
          </View>
        </View>

        {/* ═══════════════════════════════════════════════════════════════
            6. CTA SECTION
        ═══════════════════════════════════════════════════════════════ */}
        <View style={s.ctaSection}>
          <View style={s.ctaLeft}>
            <Text style={s.ctaHeading}>
              ¿LISTO PARA CONFIRMAR SU SERVICIO?
            </Text>
            <Text style={s.ctaSubtext}>
              Contáctenos para agendar su embarque o resolver cualquier duda.
            </Text>
          </View>
          <View style={s.ctaRight}>
            <Text style={s.ctaContactLabel}>Teléfono</Text>
            <Text style={s.ctaContact}>+52 (614) 123-4567</Text>
            <Text style={s.ctaContactLabel}>Correo</Text>
            <Text style={s.ctaContact}>ventas@transportesaragon.com</Text>
          </View>
        </View>

        {/* ═══════════════════════════════════════════════════════════════
            7. FOOTER
        ═══════════════════════════════════════════════════════════════ */}
        <View style={s.footer} fixed>
          <Text style={s.footerTagline}>
            Transportes Aragón — Movemos lo que importa
          </Text>
          <Text style={s.footerRfc}>RFC: TAR200101XXX</Text>
          <Text
            style={s.footerPage}
            render={({ pageNumber, totalPages }) =>
              `Página ${pageNumber} de ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
}
