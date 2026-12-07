import { configureWebsiteCalls } from "./google-ads-conversion";
import { PHONE, PHONE_HREF } from "./site";

const DESTINATION = "AW-18517739150/wtTFCL3liMcdEI6N-f1E";
const EXCLUDED = "script, style, template, noscript, textarea, [contenteditable]";
let configured = false;

function usDialNumber(value: string) {
  if (typeof value !== "string" || !/^\+?[\d ().-]+$/.test(value)) return;
  const digits = value.replace(/\D/g, "");
  if (/^\d{10}$/.test(digits)) return `+1${digits}`;
  if (/^1\d{10}$/.test(digits)) return `+${digits}`;
}

/** Configure once per document; only Google can attribute and count a call. */
export function configureWebsiteCallTracking() {
  const root = document.getElementById("root");
  if (!root || configured) return;
  configured = true;

  let forwarding: { display: string; href: string } | undefined;
  const textSwaps = new WeakMap<Text, { original: string; replaced: string }>();
  const linkSwaps = new WeakMap<HTMLAnchorElement, string>();

  function update(node: Node) {
    if (node instanceof Text) {
      const prior = textSwaps.get(node);
      const original = prior?.replaced === node.data ? prior.original : node.data;
      const replaced = forwarding ? original.replaceAll(PHONE, forwarding.display) : original;
      if (replaced !== original) textSwaps.set(node, { original, replaced });
      else textSwaps.delete(node);
      if (node.data !== replaced) node.data = replaced;
    } else if (node instanceof HTMLAnchorElement) {
      const href = node.getAttribute("href");
      if (href !== PHONE_HREF && href !== linkSwaps.get(node)) {
        linkSwaps.delete(node);
        return;
      }
      const next = forwarding?.href ?? PHONE_HREF;
      if (forwarding) linkSwaps.set(node, next);
      else linkSwaps.delete(node);
      if (href !== next) node.setAttribute("href", next);
    }
  }

  function updateTree(node: Node) {
    const element = node instanceof Element ? node : node.parentElement;
    // Only rendered app content; never touch metadata, JSON-LD or editable text.
    if (!root.contains(node) || !element || element.closest(EXCLUDED)) return;
    update(node);
    if (!(node instanceof Element)) return;
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: (child) => child instanceof Element && child.matches(EXCLUDED)
        ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
    });
    for (let child = walker.nextNode(); child; child = walker.nextNode()) update(child);
  }

  const observer = new MutationObserver((changes) => {
    for (const change of changes) {
      if (change.type === "childList") change.addedNodes.forEach(updateTree);
      else updateTree(change.target);
    }
  });

  try {
    configureWebsiteCalls(DESTINATION, {
      phone_conversion_number: PHONE,
      phone_conversion_callback: (formatted, mobile) => {
        const dial = usDialNumber(mobile);
        if (!dial || usDialNumber(formatted) !== dial || `tel:${dial}` === PHONE_HREF) {
          if (!forwarding) return;
          observer.disconnect();
          forwarding = undefined;
          updateTree(root);
          return;
        }
        forwarding = { display: formatted, href: `tel:${dial}` };
        // Google returns the number asynchronously. Cover later React commits too.
        updateTree(root);
        observer.observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["href"] });
      },
    });
  } catch {
    // The site and dial links continue to work if tracking is unavailable.
  }
}
