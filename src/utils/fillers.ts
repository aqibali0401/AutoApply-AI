import { normalize } from "./normalize";

/** React-safe value setter for <input> and <textarea>. */
function setNativeValue(el: HTMLInputElement | HTMLTextAreaElement, value: string): void {
  const proto =
    el instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
  if (setter) {
    setter.call(el, value);
  } else {
    el.value = value;
  }
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
}

export function fillTextInput(
  container: HTMLElement,
  value: string
): boolean {
  const input =
    container.querySelector<HTMLInputElement>('input[type="text"], input[type="email"], input[type="tel"], input:not([type])') ||
    container.querySelector<HTMLTextAreaElement>("textarea");
  if (!input) return false;
  setNativeValue(input, value);
  return true;
}

/**
 * Click the radio whose label text matches `value` (e.g. "Yes" / "No").
 * Google Forms radios are <div role="radio" aria-label="Yes">.
 */
export function fillRadio(container: HTMLElement, value: string): boolean {
  const target = normalize(value);
  const radios = container.querySelectorAll<HTMLElement>('[role="radio"]');
  for (const r of Array.from(radios)) {
    const label =
      r.getAttribute("aria-label") ||
      r.getAttribute("data-value") ||
      r.textContent ||
      "";
    if (normalize(label) === target) {
      r.click();
      return true;
    }
  }
  // Fallback: partial match
  for (const r of Array.from(radios)) {
    const label =
      r.getAttribute("aria-label") ||
      r.getAttribute("data-value") ||
      r.textContent ||
      "";
    if (normalize(label).includes(target)) {
      r.click();
      return true;
    }
  }
  return false;
}

/** Pick the first value in `priority` that matches an available radio option. */
export function fillRadioByPriority(container: HTMLElement, priority: string[]): boolean {
  for (const v of priority) {
    if (fillRadio(container, v)) return true;
  }
  return false;
}

/** Tick the first checkbox whose label matches `value`. */
export function fillCheckbox(container: HTMLElement, value: string): boolean {
  const target = normalize(value);
  const boxes = container.querySelectorAll<HTMLElement>('[role="checkbox"]');
  const matchOne = (exact: boolean): HTMLElement | null => {
    for (const b of Array.from(boxes)) {
      const label =
        b.getAttribute("aria-label") ||
        b.getAttribute("data-answer-value") ||
        b.textContent ||
        "";
      const n = normalize(label);
      if (exact ? n === target : n.includes(target)) return b;
    }
    return null;
  };
  const el = matchOne(true) || matchOne(false);
  if (!el) return false;
  if (el.getAttribute("aria-checked") !== "true") el.click();
  return true;
}

/** Tick the first checkbox in priority order. */
export function fillCheckboxByPriority(container: HTMLElement, priority: string[]): boolean {
  for (const v of priority) {
    if (fillCheckbox(container, v)) return true;
  }
  return false;
}

/**
 * Google Forms dropdown is a custom listbox. Open it, find option, click it.
 * NOTE: Dropdown options are rendered lazily — we have to await a tick.
 */
export async function fillDropdown(
  container: HTMLElement,
  value: string
): Promise<boolean> {
  const listbox = container.querySelector<HTMLElement>('[role="listbox"]');
  if (!listbox) return false;
  listbox.click();
  await new Promise((r) => setTimeout(r, 120));

  const target = normalize(value);
  // Options can be inside the listbox itself or in a popup appended to body.
  const findOption = (root: ParentNode): HTMLElement | null => {
    const opts = root.querySelectorAll<HTMLElement>('[role="option"]');
    for (const o of Array.from(opts)) {
      const label = o.getAttribute("data-value") || o.textContent || "";
      if (normalize(label) === target) return o;
    }
    for (const o of Array.from(opts)) {
      const label = o.getAttribute("data-value") || o.textContent || "";
      if (normalize(label).includes(target)) return o;
    }
    return null;
  };

  const opt = findOption(container) || findOption(document.body);
  if (opt) {
    opt.click();
    return true;
  }
  // Close listbox if we couldn't find anything
  listbox.click();
  return false;
}

/** Pick first value in priority order for a dropdown. */
export async function fillDropdownByPriority(
  container: HTMLElement,
  priority: string[]
): Promise<boolean> {
  for (const v of priority) {
    if (await fillDropdown(container, v)) return true;
  }
  return false;
}
