import { PROFILE } from "../types/profile.personal";
import { matchField } from "../utils/fieldMap";
import {
  fillTextInput,
  fillRadio,
  fillRadioByPriority,
  fillCheckbox,
  fillCheckboxByPriority,
  fillDropdown,
  fillDropdownByPriority
} from "../utils/fillers";
import { scanQuestions } from "./scanner";

const TAG = "[Job Form Autofill]";

async function autofill(): Promise<{ filled: number; failed: number; failures: string[] }> {
  const questions = scanQuestions();
  const failures: string[] = [];
  let filled = 0;
  let failed = 0;

  for (const q of questions) {
    const key = matchField(q.label);
    if (!key) {
      failed++;
      failures.push(`no match: ${q.label}`);
      console.warn(TAG, "no match:", q.label);
      continue;
    }
    const value = PROFILE[key];
    const isList = Array.isArray(value);
    let ok = false;
    switch (q.kind) {
      case "text":
      case "textarea":
        ok = fillTextInput(q.container, isList ? (value as string[])[0] : (value as string));
        break;
      case "radio":
        ok = isList
          ? fillRadioByPriority(q.container, value as string[])
          : fillRadio(q.container, value as string);
        break;
      case "checkbox":
        ok = isList
          ? fillCheckboxByPriority(q.container, value as string[])
          : fillCheckbox(q.container, value as string);
        break;
      case "dropdown":
        ok = isList
          ? await fillDropdownByPriority(q.container, value as string[])
          : await fillDropdown(q.container, value as string);
        break;
      default:
        ok = false;
    }
    if (ok) {
      filled++;
    } else {
      failed++;
      failures.push(`FAILED [${q.kind}] ${q.label} -> ${key}=${JSON.stringify(value)}`);
      console.warn(TAG, "FAILED", `[${q.kind}]`, q.label, "->", key, "=", value);
    }
  }
  console.log(TAG, `done. filled=${filled} failed=${failed}`);
  return { filled, failed, failures };
}

function injectButton(): void {
  if (document.getElementById("jfa-autofill-btn")) return;
  const btn = document.createElement("button");
  btn.id = "jfa-autofill-btn";
  btn.textContent = "Autofill Form";
  Object.assign(btn.style, {
    position: "fixed",
    bottom: "24px",
    right: "24px",
    zIndex: "2147483647",
    padding: "12px 18px",
    background: "#1a73e8",
    color: "#fff",
    border: "none",
    borderRadius: "24px",
    fontSize: "14px",
    fontWeight: "600",
    boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
    cursor: "pointer",
    fontFamily: "Roboto, Arial, sans-serif"
  } as Partial<CSSStyleDeclaration>);
  btn.addEventListener("click", () => {
    btn.disabled = true;
    btn.textContent = "Filling…";
    autofill()
      .then(({ filled, failed }) => {
        btn.textContent =
          failed === 0
            ? `✓ Filled ${filled}`
            : `Filled ${filled} · ${failed} failed (see console)`;
      })
      .finally(() => {
        btn.disabled = false;
        setTimeout(() => (btn.textContent = "Autofill Form"), 4000);
      });
  });
  document.body.appendChild(btn);
}

console.log(TAG, "content script loaded", PROFILE);
injectButton();

