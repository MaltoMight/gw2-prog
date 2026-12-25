"use strict";
const target = "https://infallible.chef-gw2.workers.dev/";
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

// Only the private link can open this invitation. Both keys stay in the browser.
async function redirectKey(raw, salt) {
  const base = await crypto.subtle.importKey("raw", raw, "HKDF", false, ["deriveKey"]);
  const info = new TextEncoder().encode("gw2-prog/redirect/v1/" + target);
  return crypto.subtle.deriveKey({name: "HKDF", hash: "SHA-256", salt, info}, base,
    {name: "AES-GCM", length: 256}, false, ["decrypt"]);
}

async function forward() {
  const hash = location.hash;
  history.replaceState(null, "", location.pathname);
  const match = /^#key=([\w-]{43})$/.exec(hash);
  if (!match) {
    if (!hash.includes("key=")) return location.replace(target);
    throw Error();
  }
  const raw = bytes(match[1].replace(/-/g, "+").replace(/_/g, "/"));
  const key = await redirectKey(raw, bytes("n4T0tGs/0nD4izthNUfqEp7psVLLE7hTSGfQgq9eINo="));
  const data = await crypto.subtle.decrypt({name: "AES-GCM", iv: bytes("BOXYYZiOKOVoytdg")}, key, bytes("9eWunQL5+eWk0hIeUeW9CNIjv8A/3HX/JmDXvBR2cij/TNeJSBK74kbZ8CGmLfaa9RdOOqDrdT/1Pgo="));
  const invite = new TextDecoder().decode(data);
  if (!/^[\w-]{43}$/.test(invite)) throw Error();
  location.replace(target + "#k=" + invite);
}

forward().catch(() => {
  document.querySelector("p").textContent = "This link couldn't open CheF. Copy the full private link or ask your squad for a new one.";
});
