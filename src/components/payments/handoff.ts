import type { CheckoutStart } from "@/lib/payments/types";

/** Send the browser to the gateway: Khalti uses a redirect URL, eSewa a signed form POST. */
export function handOff(start: CheckoutStart) {
  if (start.kind === "redirect") {
    window.location.assign(start.url);
    return;
  }
  const form = document.createElement("form");
  form.method = "POST";
  form.action = start.url;
  for (const [k, v] of Object.entries(start.fields)) {
    const i = document.createElement("input");
    i.type = "hidden"; i.name = k; i.value = v;
    form.appendChild(i);
  }
  document.body.appendChild(form);
  form.submit();
}
