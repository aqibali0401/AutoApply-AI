export interface FormQuestion {
  container: HTMLElement;
  label: string;
  kind: "text" | "textarea" | "radio" | "checkbox" | "dropdown" | "unknown";
}

/** Read the visible question label from a Google Forms listitem. */
function readLabel(item: HTMLElement): string {
  const heading = item.querySelector<HTMLElement>('[role="heading"]');
  if (heading?.innerText) return heading.innerText;
  const aria =
    item.querySelector<HTMLElement>("[aria-label]")?.getAttribute("aria-label") || "";
  if (aria) return aria;
  return item.innerText.split("\n")[0] || "";
}

function detectKind(item: HTMLElement): FormQuestion["kind"] {
  if (item.querySelector('[role="radio"]')) return "radio";
  if (item.querySelector('[role="checkbox"]')) return "checkbox";
  if (item.querySelector('[role="listbox"]')) return "dropdown";
  if (item.querySelector("textarea")) return "textarea";
  if (item.querySelector('input[type="text"], input[type="email"], input[type="tel"], input:not([type])'))
    return "text";
  return "unknown";
}

export function scanQuestions(): FormQuestion[] {
  const items = document.querySelectorAll<HTMLElement>('div[role="listitem"]');
  const out: FormQuestion[] = [];
  for (const item of Array.from(items)) {
    const label = readLabel(item).trim();
    if (!label) continue;
    out.push({ container: item, label, kind: detectKind(item) });
  }
  return out;
}
