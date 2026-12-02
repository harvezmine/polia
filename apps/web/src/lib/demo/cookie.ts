import { SESSION_COOKIE } from "../session";

export function setDemoUser(id: string) {
  document.cookie = `${SESSION_COOKIE}=${id}; path=/; max-age=${60 * 60 * 24 * 14}; samesite=lax`;
}

export function clearDemoUser() {
  document.cookie = `${SESSION_COOKIE}=; path=/; max-age=0; samesite=lax`;
}
