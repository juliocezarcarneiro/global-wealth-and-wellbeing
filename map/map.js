// One map, four measures. data.json is made by "Data Cleaning and Storage/build_web_data.py".
const $ = (id) => document.getElementById(id);
const BLUES = ["#d9e4ef", "#a9c3dc", "#6f9ac1", "#3f729f", "#1f4e79"];
const NONE = "#eceef1";
const money = (v) => "$" + Math.round(v).toLocaleString("en-CA");
const GROUPS = ["Low income", "Lower middle income", "Upper middle income", "High income"];

const MEASURES = {
  income: { label: "Income", cuts: [3000, 10000, 25000, 50000], format: money, unit: "per person a year",
    note: "Income is GDP per person at constant 2021 prices, adjusted for what money buys in each country. The world average is weighted by population, so India counts more than Luxembourg." },
  health: { label: "Health spending", cuts: [200, 700, 2000, 5000], format: money, unit: "per person a year",
    note: "Health spending is public and private spending per person, adjusted for what money buys in each country. Most countries are measured up to 2021." },
  gini: { label: "Inequality", cuts: [0.3, 0.35, 0.4, 0.5], format: (v) => v.toFixed(2), unit: "Gini index",
    note: "The Gini index goes from 0, where everyone has the same income, to 1, where one person has it all. Surveys are rare, so the year of each value matters. Some countries measure income and others what people spend, so small differences mean little." },
  group: { label: "Income group", cuts: [1, 2, 3], format: (v) => GROUPS[v], unit: "World Bank classification",
    note: "The World Bank sorts every country into four groups by national income per person, and updates them each year." },
};

let data, shapes, byName, measure = "income", year = 2023, chosen = "Canada";

// last known value up to the chosen year
function known(country, key = measure) {
  for (let i = year - data.years[0]; i >= 0; i--) if (country[key][i] != null) return { value: country[key][i], year: data.years[i] };
  return null;
}
const colours = () => (measure === "group" ? [BLUES[0], BLUES[1], BLUES[3], BLUES[4]] : BLUES);
const colour = (v) => colours()[d3.bisectRight(MEASURES[measure].cuts, v)];

function finding() {
  const all = data.countries.map((c) => ({ c, k: known(c) })).filter((x) => x.k).sort((a, b) => b.k.value - a.k.value);
  const top = all[0], f = MEASURES[measure].format, name = (x) => (x.c.name === "United States" ? "the United States" : x.c.name);
  const Cap = (s) => s[0].toUpperCase() + s.slice(1);
  if (measure === "income") return `The world average is ${f(data.world[year - data.years[0]])} per person. ${Cap(name(top))} has the highest income, at ${f(top.k.value)}.`;
  if (measure === "health") return `${Cap(name(top))} spends the most on health, at ${f(top.k.value)} per person. ${Cap(name(all[1]))} comes next, at ${f(all[1].k.value)}.`;
  if (measure === "gini") return `${Cap(name(top))} is the most unequal country measured, at ${f(top.k.value)}. The country in the middle is at ${f(d3.median(all, (x) => x.k.value))}.`;
  const n = (g) => all.filter((x) => x.k.value === g).length;
  return `${n(3)} countries and territories are high income and ${n(0)} are low income.`;
}

function draw() {
  const m = MEASURES[measure];
  document.querySelectorAll("#menu button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.key === measure));
  $("yearOut").textContent = year;
  $("finding").textContent = finding();
  $("note").textContent = m.note;
  d3.select("#map").selectAll("path").attr("fill", (s) => { const c = byName.get(s.properties.name), k = c && known(c); return k ? colour(k.value) : NONE; })
    .classed("on", (s) => s.properties.name === chosen);
  const f = m.format, cuts = m.cuts;
  const labels = measure === "group" ? GROUPS : [`Under ${f(cuts[0])}`, ...cuts.slice(0, -1).map((c, i) => `${f(c)} to ${f(cuts[i + 1])}`), `${f(cuts.at(-1))} or more`];
  $("legend").innerHTML = labels.map((l, i) => `<span><i style="background:${colours()[i]}"></i>${l}</span>`).join("") + `<span><i style="background:${NONE}"></i>No data</span>`;
  detail();
}

function detail() {
  const m = MEASURES[measure], c = byName.get(chosen), k = c && known(c);
  d3.select("#map").selectAll("path").classed("on", (s) => s.properties.name === chosen).filter(".on").raise();
  $("dName").textContent = chosen;
  $("dValue").textContent = k ? m.format(k.value) : "No data";
  $("dValue").className = "big" + (measure === "group" ? " words" : "");
  $("dSub").textContent = k ? `${m.unit}, ${k.year}` : "";
  const svg = d3.select("#trend").html(""), W = svg.node().clientWidth, H = 130;
  const points = c && measure !== "group" ? data.years.map((y, i) => [y, c[measure][i]]).filter((p) => p[1] != null) : [];
  if (points.length < 2) return;
  const x = d3.scaleLinear([2000, 2023], [6, W - 70]), y = d3.scaleLinear([0, d3.max(points, (p) => p[1])], [H - 24, 16]);
  svg.append("line").attr("x1", 6).attr("x2", W - 70).attr("y1", H - 24).attr("y2", H - 24).attr("stroke", "#c3c9d1");
  svg.append("path").datum(points).attr("d", d3.line((p) => x(p[0]), (p) => y(p[1]))).attr("fill", "none").attr("stroke", BLUES[4]).attr("stroke-width", 2.2);
  if (points.length < 15) svg.selectAll("circle").data(points).join("circle").attr("cx", (p) => x(p[0])).attr("cy", (p) => y(p[1])).attr("r", 3).attr("fill", BLUES[4]);
  const last = points.at(-1);
  svg.append("text").attr("x", x(last[0]) + 8).attr("y", y(last[1]) + 4).text(m.format(last[1]));
  for (const t of [2000, 2023]) svg.append("text").attr("x", x(t)).attr("y", H - 4).attr("text-anchor", t === 2000 ? "start" : "middle").text(t);
}

Promise.all([d3.json("data.json"), d3.json("countries.geojson")]).then(([d, g]) => {
  data = d; shapes = g; byName = new Map(d.countries.map((c) => [c.name, c]));
  const W = 1000, H = 500, path = d3.geoPath(d3.geoNaturalEarth1().fitExtent([[2, 2], [W - 2, H - 2]], shapes));
  d3.select("#map").attr("viewBox", `0 0 ${W} ${H}`).selectAll("path").data(shapes.features).join("path").attr("d", path)
    .on("mouseenter click", (e, s) => { chosen = s.properties.name; detail(); });
  $("menu").innerHTML = Object.entries(MEASURES).map(([k, m]) => `<button type="button" data-key="${k}">${m.label}</button>`).join("");
  $("menu").addEventListener("click", (e) => { if (e.target.dataset.key) { measure = e.target.dataset.key; draw(); } });
  $("year").addEventListener("input", (e) => { year = +e.target.value; draw(); });
  addEventListener("resize", detail);
  draw();
});
