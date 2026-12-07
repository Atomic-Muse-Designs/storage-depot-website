import { sendConversion } from "./google-ads-conversion";

const SEND_TO = "AW-18517739150/VN2ICMClhccdEI6N-f1E";
let subscribers = 0;

function trackPhoneClick(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0 || !(event.target instanceof Element)) return;
  const link = event.target.closest<HTMLAnchorElement>("a[href]");
  if (link?.protocol !== "tel:" || link.hasAttribute("download")) return;

  // Leave the browser's native dialer handoff synchronous and untouched.
  try {
    sendConversion({ send_to: SEND_TO });
  } catch {
    // The link must still work if tracking is unavailable.
  }
}

export function installPhoneConversionTracking() {
  if (subscribers++ === 0) document.addEventListener("click", trackPhoneClick, true);
  let released = false;
  return () => {
    if (released) return;
    released = true;
    if (--subscribers === 0) document.removeEventListener("click", trackPhoneClick, true);
  };
}
