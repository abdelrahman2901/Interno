export const ONBOARD_KEY = "interno_onboarded";

export function isOnboarded() {
  try {
    return localStorage.getItem(ONBOARD_KEY) === "true";
  } catch {
    return false;
  }
}

export function setOnboarded(value = true) {
  try {
    localStorage.setItem(ONBOARD_KEY, value ? "true" : "false");
  } catch {
    /* ignore */
  }
}
