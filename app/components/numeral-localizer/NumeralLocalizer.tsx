"use client";

import { useEffect } from "react";

/**
 * Site-wide Arabic-Indic numerals.
 *
 * While the site is in Arabic (html[lang="ar"]), every Western digit (0-9)
 * that reaches the screen is converted to its Arabic-Indic form (٠-٩) —
 * regardless of where the text came from: the static-text catalog, Liferay
 * structured content, article APIs, CSV statistics, or hardcoded fallbacks.
 * Converting at the DOM level is what makes backend-sourced text coverable
 * at all; per-string helpers like toLocaleNumerals() can only reach the
 * call sites someone remembered to wrap.
 *
 * How it works:
 *  - on mount (after hydration — converting any earlier would cause React
 *    hydration mismatches) it walks the document once and converts every
 *    text node and [placeholder] attribute;
 *  - a MutationObserver then converts anything rendered later: route
 *    changes, Liferay content, countdowns, charts, dialogs.
 *
 * What it deliberately leaves alone:
 *  - <input> / <textarea> VALUES — what the user types and what forms
 *    submit must stay Western for validation (phone, ID, zip) and for the
 *    backend. Only the visual placeholder is converted.
 *  - <script>/<style> content (incl. JSON-LD) and contentEditable regions.
 *  - anything inside an element marked data-western-digits — the opt-out
 *    for content that must keep 0-9 (e.g. a displayed reference code that
 *    users copy; note that conversion changes the actual text, so copied
 *    text contains ٠-٩ too).
 *
 * In English (lang="en-…") the component does nothing. Language switching
 * reloads the page (NavHeader), so checking once on mount is sufficient.
 */

const ARABIC_INDIC = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
const HAS_WESTERN = /[0-9]/;

function toArabicIndic(value: string): string {
  return value.replace(/[0-9]/g, (d) => ARABIC_INDIC[+d]);
}

/** True when this text node must not be converted. */
function isProtected(node: Text): boolean {
  const el = node.parentElement;
  if (!el) return true;
  if (el.isContentEditable) return true;
  return !!el.closest("script,style,noscript,textarea,[data-western-digits]");
}

function convertTextNode(node: Text): void {
  const value = node.data;
  // Write only when something changes: the observer sees our own writes,
  // and a no-op guard is what keeps that from looping (converted text has
  // no Western digits left, so the follow-up record falls through here).
  if (!HAS_WESTERN.test(value)) return;
  if (isProtected(node)) return;
  node.data = toArabicIndic(value);
}

function convertPlaceholder(el: Element): void {
  const value = el.getAttribute("placeholder");
  if (!value || !HAS_WESTERN.test(value)) return;
  if (el.closest("[data-western-digits]")) return;
  el.setAttribute("placeholder", toArabicIndic(value));
}

/** Convert every text node and [placeholder] under (and including) root. */
function convertTree(root: Node): void {
  if (root.nodeType === Node.TEXT_NODE) {
    convertTextNode(root as Text);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE) return;

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node: Node | null;
  while ((node = walker.nextNode())) convertTextNode(node as Text);

  const el = root as Element;
  if (el.hasAttribute("placeholder")) convertPlaceholder(el);
  el.querySelectorAll("[placeholder]").forEach(convertPlaceholder);
}

export default function NumeralLocalizer() {
  useEffect(() => {
    const lang = document.documentElement.lang;
    if (!lang || lang.startsWith("en")) return;

    // Initial pass over the whole document — documentElement, not body, so
    // the <title> (browser tab) is converted too. isProtected() keeps the
    // walker out of <script>/<style> text in <head>.
    convertTree(document.documentElement);

    const observer = new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === "characterData") {
          if (record.target.nodeType === Node.TEXT_NODE) {
            convertTextNode(record.target as Text);
          }
        } else if (record.type === "childList") {
          record.addedNodes.forEach(convertTree);
        } else if (record.type === "attributes") {
          convertPlaceholder(record.target as Element);
        }
      }
    });

    observer.observe(document.documentElement, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["placeholder"],
    });

    return () => observer.disconnect();
  }, []);

  return null;
}
