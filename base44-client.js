import { createClient } from "@base44/sdk";

const params = new URLSearchParams(window.location.search);
const readParam = (urlName, storageName, envValue) => {
  const fromUrl = params.get(urlName);
  if (fromUrl) {
    localStorage.setItem(storageName, fromUrl);
    return fromUrl;
  }
  return localStorage.getItem(storageName) || envValue || "";
};

const appId = readParam("app_id", "base44_app_id", import.meta.env.VITE_BASE44_APP_ID);
const appBaseUrl = readParam("app_base_url", "base44_app_base_url", import.meta.env.VITE_BASE44_APP_BASE_URL);
const token = readParam("access_token", "base44_access_token", "");
const functionsVersion = readParam("functions_version", "base44_functions_version", import.meta.env.VITE_BASE44_FUNCTIONS_VERSION);

if (params.has("access_token") || params.has("app_id") || params.has("app_base_url") || params.has("functions_version")) {
  for (const key of ["access_token", "app_id", "app_base_url", "functions_version"]) params.delete(key);
  const query = params.toString();
  history.replaceState({}, document.title, `${location.pathname}${query ? `?${query}` : ""}${location.hash}`);
}

let client;

export function getBase44() {
  if (!appId) {
    throw new Error("Base44 app ID is missing. Set VITE_BASE44_APP_ID or open this page with app_id.");
  }
  if (!client) {
    client = createClient({
      appId,
      token: token || undefined,
      functionsVersion: functionsVersion || undefined,
      serverUrl: "",
      requiresAuth: false,
      appBaseUrl: appBaseUrl || undefined,
    });
  }
  return client;
}

export function safeReturnTo() {
  const returnTo = new URLSearchParams(window.location.search).get("returnTo");
  if (!returnTo || !returnTo.startsWith("/") || returnTo.startsWith("//")) return "/";
  try {
    const target = new URL(returnTo, window.location.origin);
    return target.origin === window.location.origin ? `${target.pathname}${target.search}${target.hash}` : "/";
  } catch {
    return "/";
  }
}
