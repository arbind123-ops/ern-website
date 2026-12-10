const NE = "०१२३४५६७८९";
export function formatNprClient(paisa: number, lang: "en" | "ne") {
  const n = new Intl.NumberFormat("en-IN").format(Math.round(paisa / 100));
  return lang === "ne" ? `रु. ${n.replace(/\d/g, (d) => NE[+d])}` : `NPR ${n}`;
}
