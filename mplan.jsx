import { useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from "recharts";

const C = {
  bg: "#06090F", card: "#0E1320", card2: "#141C2E", border: "#1B2640",
  acc: "#3B82F6", grn: "#10B981", grnD: "#064E3B", red: "#EF4444", redD: "#7F1D1D",
  org: "#F59E0B", pur: "#8B5CF6", cyn: "#06B6D4", pnk: "#EC4899",
  txt: "#E2E8F0", dim: "#94A3B8", mut: "#64748B",
};
const PC = ["#3B82F6","#10B981","#F59E0B","#EC4899","#8B5CF6","#06B6D4","#EF4444","#84CC16","#F97316","#14B8A6","#E879F9","#FB923C"];

function fmt(n) {
  if (n == null || isNaN(n)) return "–";
  if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
  return n.toLocaleString("pt-BR");
}
function fB(n) {
  if (n == null || isNaN(n)) return "–";
  return "R$ " + n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function fP(n) {
  if (n == null || isNaN(n)) return "–";
  return n.toFixed(2) + "%";
}

function Badge({ s }) {
  const v = (s || "").toLowerCase();
  let bg, tx, lb;
  if (["active", "ativada", "enabled"].includes(v)) {
    bg = C.grnD; tx = C.grn; lb = "Ativa";
  } else if (v === "not_delivering") {
    bg = C.redD; tx = C.red; lb = "Sem veiculação";
  } else {
    bg = C.redD; tx = C.red; lb = "Inativa";
  }
  return (
    <span style={{ background: bg, color: tx, padding: "3px 10px", borderRadius: 20, fontSize: 10, fontWeight: 700, whiteSpace: "nowrap" }}>
      {lb}
    </span>
  );
}

/* ═══════════ STATUS FILTER COMPONENT ═══════════ */

function StatusFilter({ value, onChange, counts }) {
  const options = [
    { key: "all",      label: "Todos",   count: counts.all },
    { key: "active",   label: "Ativas",  count: counts.active },
    { key: "inactive", label: "Inativas", count: counts.inactive },
  ];

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10, flexWrap: "wrap" }}>
      <span style={{ fontSize: 10, color: C.mut, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.8, marginRight: 4 }}>
        Filtrar por status:
      </span>
      {options.map(function(opt) {
        const active = value === opt.key;
        return (
          <button
            key={opt.key}
            onClick={function() { onChange(opt.key); }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              padding: "4px 12px",
              border: "1px solid " + (active ? C.acc : C.border),
              borderRadius: 20,
              background: active ? "rgba(59,130,246,0.12)" : "transparent",
              color: active ? C.acc : C.dim,
              cursor: "pointer",
              fontSize: 11,
              fontWeight: active ? 700 : 500,
              fontFamily: "inherit",
              transition: "all 0.15s",
            }}
          >
            {opt.label}
            <span style={{
              background: active ? C.acc : C.border,
              color: active ? "#fff" : C.mut,
              borderRadius: 10,
              padding: "0px 6px",
              fontSize: 10,
              fontWeight: 700,
              minWidth: 18,
              textAlign: "center",
            }}>
              {opt.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function filterCamps(camps, filterKey) {
  if (filterKey === "active")   return camps.filter(function(c) { return c.s === "active"; });
  if (filterKey === "inactive") return camps.filter(function(c) { return c.s !== "active"; });
  return camps;
}

function getCounts(camps) {
  return {
    all:      camps.length,
    active:   camps.filter(function(c) { return c.s === "active"; }).length,
    inactive: camps.filter(function(c) { return c.s !== "active"; }).length,
  };
}

/* ═══════════ BASE COMPONENTS ═══════════ */

function KPI({ t, v, s, c }) {
  return (
    <div style={{ background: "linear-gradient(135deg," + C.card + "," + C.card2 + ")", border: "1px solid " + C.border, borderRadius: 14, padding: "18px 20px", flex: "1 1 180px", minWidth: 160, position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: -18, right: -18, width: 72, height: 72, borderRadius: "50%", background: c || C.acc, opacity: 0.06 }} />
      <div style={{ fontSize: 10, color: C.mut, textTransform: "uppercase", letterSpacing: 1.2, marginBottom: 5, fontWeight: 700 }}>{t}</div>
      <div style={{ fontSize: 24, fontWeight: 800, color: C.txt, letterSpacing: -0.5 }}>{v}</div>
      {s ? <div style={{ fontSize: 11, color: C.dim, marginTop: 3 }}>{s}</div> : null}
    </div>
  );
}

function STitle({ children }) {
  return (
    <h3 style={{ fontSize: 15, fontWeight: 700, color: C.txt, margin: "26px 0 12px", borderLeft: "3px solid " + C.acc, paddingLeft: 12 }}>
      {children}
    </h3>
  );
}

function CTip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div style={{ background: C.card, border: "1px solid " + C.border, borderRadius: 8, padding: "8px 12px", fontSize: 11 }}>
      <div style={{ color: C.dim, marginBottom: 3 }}>{label}</div>
      {payload.map(function(p, i) {
        return (
          <div key={i} style={{ color: p.color || C.txt, fontWeight: 600 }}>
            {p.name}: {typeof p.value === "number" ? p.value.toLocaleString("pt-BR") : p.value}
          </div>
        );
      })}
    </div>
  );
}

function Tbl({ data, cols }) {
  return (
    <div style={{ overflowX: "auto", borderRadius: 10, border: "1px solid " + C.border, marginBottom: 8 }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
        <thead>
          <tr>
            {cols.map(function(c, i) {
              return (
                <th key={i} style={{ padding: "10px 12px", background: C.card2, color: C.mut, fontWeight: 700, textAlign: c.r ? "right" : "left", borderBottom: "1px solid " + C.border, whiteSpace: "nowrap", fontSize: 10, textTransform: "uppercase", letterSpacing: 0.5 }}>
                  {c.l}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={cols.length} style={{ padding: "20px 12px", color: C.mut, textAlign: "center", fontSize: 12, fontStyle: "italic" }}>
                Nenhuma campanha encontrada para este filtro.
              </td>
            </tr>
          ) : (
            data.map(function(row, ri) {
              return (
                <tr key={ri} style={{ background: ri % 2 === 0 ? C.card : C.bg }}>
                  {cols.map(function(c, ci) {
                    return (
                      <td key={ci} style={{ padding: "9px 12px", color: C.txt, borderBottom: "1px solid " + C.border, textAlign: c.r ? "right" : "left", whiteSpace: c.nw ? "nowrap" : "normal", maxWidth: c.mw || "none", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {c.fn ? c.fn(row) : row[c.k]}
                      </td>
                    );
                  })}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

function ChartBox({ title, children, h }) {
  return (
    <div style={{ background: C.card, borderRadius: 12, padding: 18, border: "1px solid " + C.border }}>
      {title ? <div style={{ fontSize: 12, fontWeight: 700, color: C.txt, marginBottom: 12 }}>{title}</div> : null}
      <ResponsiveContainer width="100%" height={h || 240}>
        {children}
      </ResponsiveContainer>
    </div>
  );
}

/* ═══════════ DATA ═══════════ */

const planetaMetaCamps = [
  { n: "[RMKT]-[SITE]-[CARRINHO]-[26/03]", s: "inactive", sp: 1.68, rc: 124, imp: 126, res: null, ind: "–", cpr: null },
  { n: "[REC]-[FRETE+MATERIAL]-02/02", s: "active", sp: 362.22, rc: 207533, imp: 340683, res: 207533, ind: "Alcance", cpr: 1.75 },
  { n: "[CATALAGO]-[ADV+]-[DADOS CARRINHO]-[15/04]", s: "active", sp: 416.51, rc: 11511, imp: 28761, res: 128, ind: "Add to Cart", cpr: 3.25 },
  { n: "[CATALAGO]-[ADV+]-[COMPRA]-[15/04]", s: "inactive", sp: 107.12, rc: 3017, imp: 3717, res: null, ind: "–", cpr: null },
  { n: "[P1]-[CHEQUE MORADIA]-[IG/FB]-[20/02]", s: "active", sp: 582.04, rc: 24680, imp: 53674, res: 232, ind: "Conversas", cpr: 2.51 },
  { n: "[CATALAGO]-[ADV+]-[COMPRA]-[20/04]", s: "inactive", sp: 71.22, rc: 2242, imp: 2308, res: null, ind: "–", cpr: null },
  { n: "[TURBO]-[09/04] FRETE GRÁTIS", s: "inactive", sp: 48.03, rc: 3719, imp: 5157, res: 76, ind: "Link Click", cpr: 0.63 },
  { n: "[FRIO]-[DVR/CAMERAS]-[ADV]-[14/04]", s: "inactive", sp: 38.33, rc: 571, imp: 722, res: null, ind: "–", cpr: null },
  { n: "[MORNO]-[SITE]-[ENTREGA]-[17/04]", s: "inactive", sp: 165.07, rc: 14468, imp: 21819, res: 456, ind: "Landing Page", cpr: 0.36 },
  { n: "[CATALAGO]-[SEMELH.]-[ADV+]-[23/04]", s: "inactive", sp: 83.41, rc: 4213, imp: 7344, res: 12, ind: "Add to Cart", cpr: 6.95 },
  { n: "[P1]-[CHEQUE MORADIA]-[IG/FB]-[24/04]", s: "inactive", sp: 50.66, rc: 2873, imp: 4480, res: 4, ind: "Conversas", cpr: 12.67 },
  { n: "[MORNO]-[BRANDING]-[PROMOÇÃO]-[27/04]", s: "inactive", sp: 42.57, rc: 19848, imp: 28922, res: 19848, ind: "Alcance", cpr: 2.14 },
  { n: "[P1]-[CHEQUE MORADIA]-[IG/FB]-[30/04]", s: "active", sp: 28.17, rc: 1942, imp: 2299, res: 12, ind: "Conversas", cpr: 2.35 },
];

const planetaGoogle = {
  search: { sp: 7278.19, cl: 1779, imp: 30196, ctr: 5.89, conv: 569, cpaConv: 12.79, cr: 31.98 },
  pmax: { sp: 4560.37, cl: 2043, imp: 47502, ctr: 4.30, conv: 488, cpaConv: 9.35, cr: 12.73 },
  gmn: { sp: 1295.32, imp: 10400, cl: 996, calls: 23 },
};

const planetaKW = [
  { kw: "loja de eletrica perto de mim", cl: 401, imp: 6144, conv: 126, cost: 1581.97, ctr: 6.53, cr: 31.42 },
  { kw: "[comprar material elétrico]", cl: 309, imp: 3557, conv: 108, cost: 1236.85, ctr: 8.69, cr: 34.95 },
  { kw: "loja iluminação", cl: 308, imp: 6565, conv: 95, cost: 1230.82, ctr: 4.69, cr: 30.84 },
  { kw: "cabos eletricos", cl: 219, imp: 7699, conv: 81, cost: 983.41, ctr: 2.84, cr: 36.99 },
  { kw: "[material elétrico]", cl: 135, imp: 1767, conv: 47, cost: 576.38, ctr: 7.64, cr: 34.81 },
  { kw: "[loja de material elétrico]", cl: 141, imp: 1153, conv: 40, cost: 594.11, ctr: 12.23, cr: 28.37 },
  { kw: "distribuidora material elétrico", cl: 48, imp: 562, conv: 14, cost: 206.34, ctr: 8.54, cr: 29.17 },
  { kw: "loja material elétrico perto", cl: 56, imp: 544, conv: 16, cost: 232.97, ctr: 10.29, cr: 28.57 },
];

const havCamps = [
  { n: "[MORNO]-[HAV]-[WPP]-[MF]-[01/12]", s: "inactive", sp: 34.55, rc: 6935, imp: 7947, res: 30, ind: "Conversas", cpm: 4.35, lc: 79, ctr: 0.99 },
  { n: "[TURBO]-[20/01] Havaianas iFood", s: "active", sp: 310.13, rc: 39156, imp: 59737, res: 1667, ind: "Visitas perfil", cpm: 5.19, lc: 1615, ctr: 2.70 },
  { n: "[FRIO]-[REC LOCAL]-[FORMOSA]-[10/02]", s: "inactive", sp: 41.54, rc: 30626, imp: 40715, res: 30626, ind: "Alcance", cpm: 1.02, lc: 0, ctr: 0 },
  { n: "[MORNO]-[HAVABAZAR]-[TRAFEGO]-[24/03]", s: "inactive", sp: 115.55, rc: 15578, imp: 23198, res: 728, ind: "Landing Page", cpm: 4.98, lc: 1082, ctr: 4.66 },
  { n: "[MORNO]-[Vini Jr.]-[WPP]-[MF]-[01/04]", s: "active", sp: 891.27, rc: 63349, imp: 178336, res: 709, ind: "Conversas", cpm: 5.00, lc: 1789, ctr: 1.00 },
  { n: "[FRIO]-[REC]-[Vini.Jr]-[06/04]", s: "inactive", sp: 356.67, rc: 197629, imp: 324473, res: 197629, ind: "Alcance", cpm: 1.10, lc: 0, ctr: 0 },
  { n: "[MORNO]-[Vini Jr.]-[WPP]-[M]-[11/04]", s: "inactive", sp: 63.59, rc: 8088, imp: 11538, res: 24, ind: "Conversas", cpm: 5.51, lc: 67, ctr: 0.58 },
  { n: "[TURBO]-[27/04] Dia das Mães", s: "active", sp: 34.35, rc: 3968, imp: 4663, res: 125, ind: "Visitas perfil", cpm: 7.37, lc: 112, ctr: 2.40 },
  { n: "[MORNO]-[DIA DAS MAES]-[FM]-[30/04]", s: "active", sp: 18.54, rc: 2555, imp: 3101, res: 31, ind: "Conversas", cpm: 5.98, lc: 81, ctr: 2.61 },
];

const usaCamps = [
  { n: "[MORNO]-[WPP-VENDA]-[PQS]-[18/02]", s: "inactive", sp: 180.60, rc: 11064, imp: 19290, res: 62, ind: "Conversas", conv: 62 },
  { n: "[MORNO]-[WPP VENDA]-[P.VARGAS]-[14/03]", s: "inactive", sp: 12.50, rc: 857, imp: 1052, res: 8, ind: "Conversas", conv: 8 },
  { n: "[ABERTO]-[REC]-[F]-[PROMO]-[26/03]", s: "inactive", sp: 141.67, rc: 82500, imp: 137522, res: 82500, ind: "Alcance", conv: 0 },
  { n: "[VENDA]-[WPP-SEMELH.]-[IT.CENTER]", s: "active", sp: 669.84, rc: 25915, imp: 64987, res: 261, ind: "Conversas", conv: 261 },
  { n: "[MORNO]-[REC]-[FALTA 3 DIAS]-[12/04]", s: "inactive", sp: 29.75, rc: 23559, imp: 24635, res: 23559, ind: "Alcance", conv: 0 },
  { n: "[MORNO]-[TRAFEGO]-[BAZAR]-[11/04]", s: "inactive", sp: 447.78, rc: 57141, imp: 105996, res: 1948, ind: "Landing Page", conv: 0 },
  { n: "[RMKT]-[BAZAR]-[13/04]", s: "inactive", sp: 42.92, rc: 6005, imp: 6798, res: 393, ind: "Landing Page", conv: 0 },
  { n: "[FRIO]-[REC INVERNO]-[IG/FB]-[20/04]", s: "inactive", sp: 115.64, rc: 52394, imp: 86388, res: 52394, ind: "Alcance", conv: 0 },
  { n: "[MORNO]-[ENGAJ]-[WPP]-[20/04]", s: "inactive", sp: 40.99, rc: 1650, imp: 2476, res: null, ind: "–", conv: 0 },
  { n: "[MORNO]-[ENGAJ]-[WPP]-[23/04]", s: "inactive", sp: 7.07, rc: 463, imp: 596, res: 1, ind: "Conversas", conv: 1 },
  { n: "[MORNO]-[WPP]-[CASTANHEIRA]-[23/04]", s: "active", sp: 153.67, rc: 8070, imp: 12706, res: 67, ind: "Conversas", conv: 67 },
  { n: "[REC]-[ABERTO]-[TENIS]-[27/04]", s: "active", sp: 69.16, rc: 34669, imp: 43939, res: 34669, ind: "Alcance", conv: 0 },
  { n: "[VENDA]-[WPP-FRIO]-[IT.CENTER]-[28/04]", s: "active", sp: 53.77, rc: 3297, imp: 4261, res: 30, ind: "Conversas", conv: 30 },
];

const marcCamps = [
  { n: "[LEADS]-[TESTE PUBLICO]-[ELETROSTATICO]-[26/02]", s: "inactive", sp: 488.08, rc: 19360, imp: 34451, res: 31, ind: "Conversas", lc: 212, cpm: 14.17 },
  { n: "[WPP]-[MENSAGEM]-[PINTURA-ELETROSTÁTICA]-[14/03]", s: "inactive", sp: 29.90, rc: 2069, imp: 2316, res: 1, ind: "Conversas", lc: 12, cpm: 12.91 },
];

const marcSets = [
  { n: "Melhoria da Casa / DIY / Público Amplo", s: "not_delivering", sp: 488.08, res: 31, cpr: 15.74 },
  { n: "Casa / Marcenaria / Residencial", s: "not_delivering", sp: 29.90, res: 1, cpr: 29.90 },
];

const marcGMN = { sp: 732.61, imp: 51500, cl: 3850, calls: 20 };

/* ═══════════ VIEWS ═══════════ */

function OverviewView() {
  const d = [
    { name: "Planeta Energia", meta: 1997, google: 11839, gmn: 1295, total: 15131, color: C.acc },
    { name: "Havaianas", meta: 1866, google: 0, gmn: 0, total: 1866, color: C.pnk },
    { name: "Usaflex", meta: 1965, google: 0, gmn: 0, total: 1965, color: C.pur },
    { name: "Masterplan Marc.", meta: 518, google: 0, gmn: 733, total: 1251, color: C.org },
  ];
  var gt = d.reduce(function(a, b) { return a + b.total; }, 0);

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 20 }}>
        <KPI t="Investimento Total (Geral)" v={fB(gt)} s="4 empresas • Abril 2026" c={C.acc} />
        <KPI t="Maior Investimento" v="Planeta Energia" s={fB(15131)} c={C.grn} />
        <KPI t="Conversões Google" v={fmt(1057)} s="Pesquisa (569) + PMax (488)" c={C.pur} />
        <KPI t="Total Conversas Meta" v={fmt(1503)} s="WhatsApp / Messenger" c={C.cyn} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
        <ChartBox title="Investimento por Empresa">
          <BarChart data={d} barSize={34}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
            <XAxis dataKey="name" tick={{ fill: C.dim, fontSize: 10 }} />
            <YAxis tick={{ fill: C.dim, fontSize: 10 }} tickFormatter={function(v) { return "R$" + (v / 1000).toFixed(0) + "K"; }} />
            <Tooltip content={<CTip />} />
            <Bar dataKey="total" name="Total (R$)" radius={[5, 5, 0, 0]}>
              {d.map(function(e, i) { return <Cell key={i} fill={e.color} />; })}
            </Bar>
          </BarChart>
        </ChartBox>
        <ChartBox title="Distribuição do Orçamento">
          <PieChart>
            <Pie data={d.map(function(e) { return { name: e.name, value: e.total }; })} dataKey="value" cx="50%" cy="50%" outerRadius={85} innerRadius={42} paddingAngle={3} strokeWidth={0}>
              {d.map(function(e, i) { return <Cell key={i} fill={e.color} />; })}
            </Pie>
            <Tooltip content={<CTip />} />
            <Legend wrapperStyle={{ fontSize: 10 }} />
          </PieChart>
        </ChartBox>
      </div>
      <STitle>Comparativo de Canais por Empresa</STitle>
      <ChartBox title="">
        <BarChart data={d} barGap={4} barSize={18}>
          <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
          <XAxis dataKey="name" tick={{ fill: C.dim, fontSize: 10 }} />
          <YAxis tick={{ fill: C.dim, fontSize: 10 }} tickFormatter={function(v) { return "R$" + (v / 1000).toFixed(0) + "K"; }} />
          <Tooltip content={<CTip />} />
          <Legend wrapperStyle={{ fontSize: 10 }} />
          <Bar dataKey="meta" name="Meta Ads" fill={C.acc} radius={[4, 4, 0, 0]} />
          <Bar dataKey="google" name="Google Ads" fill={C.grn} radius={[4, 4, 0, 0]} />
          <Bar dataKey="gmn" name="Google Maps" fill={C.org} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ChartBox>
    </div>
  );
}

function PlanetaView() {
  const [metaFilter, setMetaFilter] = useState("all");

  var tMeta = planetaMetaCamps.reduce(function(a, b) { return a + b.sp; }, 0);
  var tGoogle = planetaGoogle.search.sp + planetaGoogle.pmax.sp;
  var tGConv = planetaGoogle.search.conv + planetaGoogle.pmax.conv;
  var tAll = tMeta + tGoogle + planetaGoogle.gmn.sp;
  var ac = planetaMetaCamps.filter(function(c) { return c.s === "active"; }).length;
  var ic = planetaMetaCamps.length - ac;
  var spCh = [
    { name: "Meta Ads", value: Math.round(tMeta) },
    { name: "Google Pesquisa", value: Math.round(planetaGoogle.search.sp) },
    { name: "Google PMax", value: Math.round(planetaGoogle.pmax.sp) },
    { name: "Google Maps", value: Math.round(planetaGoogle.gmn.sp) },
  ];

  var filteredMeta = filterCamps(planetaMetaCamps, metaFilter);
  var metaCounts = getCounts(planetaMetaCamps);

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
        <KPI t="Investimento Total" v={fB(tAll)} s="Meta + Google + GMN" c={C.acc} />
        <KPI t="Conversões Google" v={fmt(tGConv)} s={"CPA médio: " + fB(tGoogle / tGConv)} c={C.grn} />
        <KPI t="Conversas Meta" v={fmt(248)} s="WhatsApp iniciadas" c={C.pur} />
        <KPI t="Cliques Google" v={fmt(planetaGoogle.search.cl + planetaGoogle.pmax.cl)} s={"CTR médio: " + fP((planetaGoogle.search.ctr + planetaGoogle.pmax.ctr) / 2)} c={C.org} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 8 }}>
        <ChartBox title="Distribuição de Investimento por Canal">
          <PieChart>
            <Pie data={spCh} dataKey="value" cx="50%" cy="50%" outerRadius={78} innerRadius={38} paddingAngle={3} strokeWidth={0}>
              {spCh.map(function(_, i) { return <Cell key={i} fill={PC[i]} />; })}
            </Pie>
            <Tooltip content={<CTip />} />
            <Legend wrapperStyle={{ fontSize: 10 }} />
          </PieChart>
        </ChartBox>
        <ChartBox title="Google Ads — Conversões por Campanha">
          <BarChart data={[{ name: "Pesquisa", conv: 569 }, { name: "PMax", conv: 488 }]} barSize={44}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
            <XAxis dataKey="name" tick={{ fill: C.dim, fontSize: 11 }} />
            <YAxis tick={{ fill: C.dim, fontSize: 11 }} />
            <Tooltip content={<CTip />} />
            <Bar dataKey="conv" name="Conversões" fill={C.acc} radius={[5, 5, 0, 0]} />
          </BarChart>
        </ChartBox>
      </div>

      <STitle>Google Ads — Pesquisa</STitle>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 14 }}>
        <KPI t="Conversões" v={fmt(569)} s="Taxa: 31,98%" c={C.grn} />
        <KPI t="CPA" v={fB(12.79)} s="Custo por conversão" c={C.org} />
        <KPI t="Cliques" v={fmt(1779)} s="CTR: 5,89%" c={C.acc} />
        <KPI t="Investimento" v={fB(7278.19)} s="Orçamento: R$ 280/dia" c={C.red} />
      </div>

      <STitle>Top Palavras-chave (Google Pesquisa)</STitle>
      <Tbl data={planetaKW} cols={[
        { l: "Palavra-chave", k: "kw" },
        { l: "Cliques", r: true, fn: function(r) { return fmt(r.cl); } },
        { l: "Impr.", r: true, fn: function(r) { return fmt(r.imp); } },
        { l: "Conv.", r: true, fn: function(r) { return fmt(r.conv); } },
        { l: "Custo", r: true, nw: true, fn: function(r) { return fB(r.cost); } },
        { l: "CTR", r: true, fn: function(r) { return fP(r.ctr); } },
        { l: "Taxa Conv.", r: true, fn: function(r) { return fP(r.cr); } },
      ]} />

      <STitle>Google Ads — Performance Max</STitle>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 14 }}>
        <KPI t="Conversões" v={fmt(488)} s="Taxa: 12,73%" c={C.grn} />
        <KPI t="CPA" v={fB(9.35)} s="Custo por conversão" c={C.org} />
        <KPI t="Valor Conv." v={fB(488)} s="ROAS: 0,11" c={C.pur} />
        <KPI t="Investimento" v={fB(4560.37)} s="Orçamento: R$ 150/dia" c={C.red} />
      </div>

      <STitle>Google Maps — Perfil da Empresa</STitle>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 14 }}>
        <KPI t="Gasto GMN" v={fB(1295.32)} s="R$ 50/dia" c={C.acc} />
        <KPI t="Impressões" v={fmt(10400)} c={C.cyn} />
        <KPI t="Cliques" v={fmt(996)} c={C.grn} />
        <KPI t="Chamadas" v="23" c={C.org} />
      </div>

      <STitle>{"Meta Ads — Campanhas (" + ac + " ativas / " + ic + " inativas)"}</STitle>
      <StatusFilter value={metaFilter} onChange={setMetaFilter} counts={metaCounts} />
      <Tbl data={filteredMeta} cols={[
        { l: "Campanha", fn: function(r) { return <span style={{ fontSize: 11 }}>{r.n}</span>; }, mw: 260 },
        { l: "Status", fn: function(r) { return <Badge s={r.s} />; }, nw: true },
        { l: "Invest.", r: true, nw: true, fn: function(r) { return fB(r.sp); } },
        { l: "Alcance", r: true, fn: function(r) { return fmt(r.rc); } },
        { l: "Impr.", r: true, fn: function(r) { return fmt(r.imp); } },
        { l: "Resultados", r: true, fn: function(r) { return r.res ? fmt(r.res) : "–"; } },
        { l: "Tipo", fn: function(r) { return <span style={{ fontSize: 10, color: C.dim }}>{r.ind}</span>; } },
        { l: "CPR", r: true, nw: true, fn: function(r) { return r.cpr ? fB(r.cpr) : "–"; } },
      ]} />
    </div>
  );
}

function HavaianasView() {
  const [metaFilter, setMetaFilter] = useState("all");

  var tSp = havCamps.reduce(function(a, b) { return a + b.sp; }, 0);
  var tLc = havCamps.reduce(function(a, b) { return a + (b.lc || 0); }, 0);
  var ac = havCamps.filter(function(c) { return c.s === "active"; }).length;
  var ic = havCamps.length - ac;
  var barData = havCamps.map(function(c) { return { name: c.n.length > 24 ? c.n.substring(0, 24) + "..." : c.n, spend: c.sp }; });

  var filteredMeta = filterCamps(havCamps, metaFilter);
  var metaCounts = getCounts(havCamps);

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
        <KPI t="Investimento Total" v={fB(tSp)} s="Abril 2026" c={C.pnk} />
        <KPI t="Conversas WhatsApp" v={fmt(794)} s={"CPR: " + fB(891.27 / 709)} c={C.grn} />
        <KPI t="Alcance Total" v={fmt(367884)} s={fmt(653708) + " impressões"} c={C.cyn} />
        <KPI t="Cliques no Link" v={fmt(tLc)} c={C.acc} />
        <KPI t="Vis. Landing Page" v={fmt(728)} s="Campanha HavaBazar" c={C.pur} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 14, marginBottom: 8 }}>
        <ChartBox title="Investimento por Campanha">
          <BarChart data={barData} barSize={22} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
            <XAxis type="number" tick={{ fill: C.dim, fontSize: 10 }} />
            <YAxis type="category" dataKey="name" tick={{ fill: C.dim, fontSize: 9 }} width={150} />
            <Tooltip content={<CTip />} />
            <Bar dataKey="spend" name="Invest. (R$)" fill={C.pnk} radius={[0, 5, 5, 0]} />
          </BarChart>
        </ChartBox>
        <ChartBox title="Status das Campanhas">
          <PieChart>
            <Pie data={[{ name: "Ativas", value: ac }, { name: "Inativas", value: ic }]} dataKey="value" cx="50%" cy="50%" outerRadius={68} innerRadius={34} paddingAngle={5} strokeWidth={0}>
              <Cell fill={C.grn} />
              <Cell fill={C.red} />
            </Pie>
            <Tooltip content={<CTip />} />
            <Legend wrapperStyle={{ fontSize: 10 }} />
          </PieChart>
        </ChartBox>
      </div>
      <STitle>{"Campanhas Meta Ads (" + ac + " ativas / " + ic + " inativas)"}</STitle>
      <StatusFilter value={metaFilter} onChange={setMetaFilter} counts={metaCounts} />
      <Tbl data={filteredMeta} cols={[
        { l: "Campanha", fn: function(r) { return <span style={{ fontSize: 11 }}>{r.n}</span>; }, mw: 260 },
        { l: "Status", fn: function(r) { return <Badge s={r.s} />; }, nw: true },
        { l: "Invest.", r: true, nw: true, fn: function(r) { return fB(r.sp); } },
        { l: "Alcance", r: true, fn: function(r) { return fmt(r.rc); } },
        { l: "Impr.", r: true, fn: function(r) { return fmt(r.imp); } },
        { l: "Resultados", r: true, fn: function(r) { return r.res ? fmt(r.res) : "–"; } },
        { l: "Tipo", fn: function(r) { return <span style={{ fontSize: 10, color: C.dim }}>{r.ind}</span>; } },
        { l: "CPM", r: true, nw: true, fn: function(r) { return r.cpm ? fB(r.cpm) : "–"; } },
        { l: "CTR", r: true, fn: function(r) { return r.ctr ? fP(r.ctr) : "–"; } },
      ]} />
    </div>
  );
}

function UsaflexView() {
  const [metaFilter, setMetaFilter] = useState("all");

  var tSp = usaCamps.reduce(function(a, b) { return a + b.sp; }, 0);
  var convC = usaCamps.filter(function(c) { return c.conv > 0 && c.ind === "Conversas"; });
  var tConvSp = convC.reduce(function(a, b) { return a + b.sp; }, 0);
  var tConvR = convC.reduce(function(a, b) { return a + b.conv; }, 0);
  var ac = usaCamps.filter(function(c) { return c.s === "active"; }).length;
  var ic = usaCamps.length - ac;
  var pieData = usaCamps.map(function(c) { return { name: c.n.length > 20 ? c.n.substring(0, 20) + "..." : c.n, value: Math.round(c.sp) }; });
  var convBarData = convC.map(function(c) { return { name: c.n.length > 18 ? c.n.substring(0, 18) + "..." : c.n, conversas: c.conv }; });

  var filteredMeta = filterCamps(usaCamps, metaFilter);
  var metaCounts = getCounts(usaCamps);

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
        <KPI t="Investimento Total" v={fB(tSp)} s="Abril 2026" c={C.acc} />
        <KPI t="Conversas WhatsApp" v={fmt(tConvR)} s={"CPR: " + fB(tConvSp / tConvR)} c={C.grn} />
        <KPI t="Landing Page Views" v={fmt(2341)} s="Campanhas Bazar" c={C.pur} />
        <KPI t="Campanhas Ativas" v={ac} s={ic + " inativas"} c={C.org} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 8 }}>
        <ChartBox title="Distribuição de Investimento">
          <PieChart>
            <Pie data={pieData} dataKey="value" cx="50%" cy="50%" outerRadius={78} innerRadius={34} paddingAngle={2} strokeWidth={0}>
              {pieData.map(function(_, i) { return <Cell key={i} fill={PC[i % PC.length]} />; })}
            </Pie>
            <Tooltip content={<CTip />} />
            <Legend wrapperStyle={{ fontSize: 9 }} />
          </PieChart>
        </ChartBox>
        <ChartBox title="Conversas por Campanha (WPP)">
          <BarChart data={convBarData} barSize={28}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
            <XAxis dataKey="name" tick={{ fill: C.dim, fontSize: 9 }} angle={-15} textAnchor="end" height={55} />
            <YAxis tick={{ fill: C.dim, fontSize: 10 }} />
            <Tooltip content={<CTip />} />
            <Bar dataKey="conversas" name="Conversas" fill={C.grn} radius={[5, 5, 0, 0]} />
          </BarChart>
        </ChartBox>
      </div>
      <STitle>{"Campanhas Meta Ads (" + ac + " ativas / " + ic + " inativas)"}</STitle>
      <StatusFilter value={metaFilter} onChange={setMetaFilter} counts={metaCounts} />
      <Tbl data={filteredMeta} cols={[
        { l: "Campanha", fn: function(r) { return <span style={{ fontSize: 11 }}>{r.n}</span>; }, mw: 260 },
        { l: "Status", fn: function(r) { return <Badge s={r.s} />; }, nw: true },
        { l: "Invest.", r: true, nw: true, fn: function(r) { return fB(r.sp); } },
        { l: "Alcance", r: true, fn: function(r) { return fmt(r.rc); } },
        { l: "Impr.", r: true, fn: function(r) { return fmt(r.imp); } },
        { l: "Resultados", r: true, fn: function(r) { return r.res ? fmt(r.res) : "–"; } },
        { l: "Tipo", fn: function(r) { return <span style={{ fontSize: 10, color: C.dim }}>{r.ind}</span>; } },
        { l: "Conversas", r: true, fn: function(r) { return fmt(r.conv); } },
      ]} />
    </div>
  );
}

function MarcenariaView() {
  const [campFilter, setCampFilter] = useState("all");
  const [setsFilter, setSetsFilter] = useState("all");

  var tMeta = marcCamps.reduce(function(a, b) { return a + b.sp; }, 0);
  var tAll = tMeta + marcGMN.sp;

  var filteredCamps = filterCamps(marcCamps, campFilter);
  var campCounts = getCounts(marcCamps);

  var filteredSets = filterCamps(marcSets, setsFilter);
  var setsCounts = getCounts(marcSets);

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
        <KPI t="Investimento Total" v={fB(tAll)} s="Meta + Google Maps" c={C.org} />
        <KPI t="Conversas WhatsApp" v={fmt(32)} s={"CPR: " + fB(tMeta / 32)} c={C.grn} />
        <KPI t="Alcance Meta" v={fmt(21429)} s={fmt(36767) + " impressões"} c={C.cyn} />
        <KPI t="Cliques no Link" v={fmt(224)} s="Meta Ads" c={C.acc} />
      </div>

      <STitle>Google Maps — Perfil da Empresa</STitle>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 14 }}>
        <KPI t="Gasto GMN" v={fB(732.61)} s="R$ 30/dia" c={C.acc} />
        <KPI t="Impressões" v={fmt(51500)} c={C.cyn} />
        <KPI t="Cliques" v={fmt(3850)} c={C.grn} />
        <KPI t="Chamadas" v="20" c={C.org} />
      </div>

      <STitle>Meta Ads — Campanhas</STitle>
      <StatusFilter value={campFilter} onChange={setCampFilter} counts={campCounts} />
      <Tbl data={filteredCamps} cols={[
        { l: "Campanha", fn: function(r) { return <span style={{ fontSize: 11 }}>{r.n}</span>; }, mw: 300 },
        { l: "Status", fn: function(r) { return <Badge s={r.s} />; }, nw: true },
        { l: "Invest.", r: true, nw: true, fn: function(r) { return fB(r.sp); } },
        { l: "Alcance", r: true, fn: function(r) { return fmt(r.rc); } },
        { l: "Impr.", r: true, fn: function(r) { return fmt(r.imp); } },
        { l: "Conversas", r: true, fn: function(r) { return fmt(r.res); } },
        { l: "Cliques Link", r: true, fn: function(r) { return fmt(r.lc); } },
        { l: "CPM", r: true, nw: true, fn: function(r) { return fB(r.cpm); } },
      ]} />

      <STitle>Conjuntos de Anúncios</STitle>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
        <ChartBox title="Resultados por Conjunto" h={180}>
          <BarChart data={marcSets.map(function(s) { return { name: s.n.length > 22 ? s.n.substring(0, 22) + "..." : s.n, res: s.res || 0 }; })} barSize={28} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
            <XAxis type="number" tick={{ fill: C.dim, fontSize: 10 }} />
            <YAxis type="category" dataKey="name" tick={{ fill: C.dim, fontSize: 9 }} width={160} />
            <Tooltip content={<CTip />} />
            <Bar dataKey="res" name="Conversas" fill={C.org} radius={[0, 5, 5, 0]} />
          </BarChart>
        </ChartBox>
        <ChartBox title="Investimento por Conjunto" h={180}>
          <PieChart>
            <Pie data={marcSets.map(function(s) { return { name: s.n.length > 20 ? s.n.substring(0, 20) + "..." : s.n, value: Math.round(s.sp) }; })} dataKey="value" cx="50%" cy="50%" outerRadius={65} innerRadius={28} paddingAngle={3} strokeWidth={0}>
              {marcSets.map(function(_, i) { return <Cell key={i} fill={PC[i]} />; })}
            </Pie>
            <Tooltip content={<CTip />} />
            <Legend wrapperStyle={{ fontSize: 10 }} />
          </PieChart>
        </ChartBox>
      </div>
      <StatusFilter value={setsFilter} onChange={setSetsFilter} counts={setsCounts} />
      <Tbl data={filteredSets} cols={[
        { l: "Conjunto de Anúncios", k: "n" },
        { l: "Status", fn: function(r) { return <Badge s={r.s} />; }, nw: true },
        { l: "Invest.", r: true, nw: true, fn: function(r) { return fB(r.sp); } },
        { l: "Conversas", r: true, fn: function(r) { return fmt(r.res); } },
        { l: "CPR", r: true, nw: true, fn: function(r) { return fB(r.cpr); } },
      ]} />
    </div>
  );
}

/* ═══════════ MAIN ═══════════ */

var tabs = [
  { id: "overview", label: "Visão Geral", icon: "📊" },
  { id: "planeta", label: "Planeta Energia", icon: "⚡" },
  { id: "havaianas", label: "Havaianas", icon: "🩴" },
  { id: "usaflex", label: "Usaflex", icon: "👟" },
  { id: "marcenaria", label: "Masterplan Marcenaria", icon: "🪵" },
];

export default function Dashboard() {
  const [tab, setTab] = useState("overview");

  return (
    <div style={{ fontFamily: "'DM Sans','Segoe UI',system-ui,sans-serif", background: C.bg, color: C.txt, minHeight: "100vh" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,500;0,9..40,700;0,9..40,800&display=swap" rel="stylesheet" />

      <div style={{ background: "linear-gradient(135deg," + C.card + ",#080C16)", borderBottom: "1px solid " + C.border, padding: "18px 24px 0", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: "linear-gradient(135deg," + C.acc + "," + C.pur + ")", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 800, color: "#fff" }}>M</div>
          <div>
            <div style={{ fontSize: 17, fontWeight: 800, letterSpacing: -0.3 }}>Masterplan — Dashboard de Mídia</div>
            <div style={{ fontSize: 11, color: C.mut }}>Período: 01 a 30 de Abril de 2026</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 2, overflowX: "auto" }}>
          {tabs.map(function(t) {
            return (
              <button
                key={t.id}
                onClick={function() { setTab(t.id); }}
                style={{
                  padding: "9px 16px",
                  border: "none",
                  borderBottom: tab === t.id ? "2px solid " + C.acc : "2px solid transparent",
                  background: tab === t.id ? "rgba(59,130,246,0.08)" : "transparent",
                  color: tab === t.id ? C.acc : C.dim,
                  cursor: "pointer",
                  fontSize: 12,
                  fontWeight: tab === t.id ? 700 : 500,
                  whiteSpace: "nowrap",
                  borderRadius: "7px 7px 0 0",
                  transition: "all 0.2s",
                  fontFamily: "inherit",
                }}
              >
                <span style={{ marginRight: 5 }}>{t.icon}</span>{t.label}
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ padding: "22px 24px 36px" }}>
        {tab === "overview" ? <OverviewView /> : null}
        {tab === "planeta" ? <PlanetaView /> : null}
        {tab === "havaianas" ? <HavaianasView /> : null}
        {tab === "usaflex" ? <UsaflexView /> : null}
        {tab === "marcenaria" ? <MarcenariaView /> : null}
      </div>
    </div>
  );
}
