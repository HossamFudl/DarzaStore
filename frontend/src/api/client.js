// The one place that talks to the API.
export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details || [];
  }
}

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => (onUnauthorized = fn);

export async function api(path, { method = "GET", body, query, raw = false } = {}) {
  const url = new URL(`/api${path}`, window.location.origin);
  for (const [key, value] of Object.entries(query || {})) {
    if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, value);
  }

  let res;
  try {
    res = await fetch(url, {
      method,
      credentials: "include",
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Can't reach the server. Check your connection and try again.");
  }

  if (res.ok) {
    if (raw) return res;
    return res.status === 204 ? null : res.json();
  }

  let data = {};
  try {
    data = await res.json();
  } catch {
    /* no JSON body */
  }
  if (res.status === 429) {
    throw new ApiError(429, "Too many attempts. Try again in a few minutes.");
  }
  // 401 from /auth/me or /auth/login is normal. Anywhere else the session has ended.
  if (res.status === 401 && !path.startsWith("/auth/")) onUnauthorized();
  throw new ApiError(res.status, data.error || "Something went wrong. Please try again.", data.details);
}

export async function downloadInvoice(order) {
  const res = await api(`/orders/${order.id}/invoice`, { raw: true });
  const blob = await res.blob();
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `invoice-${order.number}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

// Map the API's field errors onto react-hook-form fields.
export function applyFieldErrors(error, setError, knownFields) {
  let applied = false;
  for (const d of error.details || []) {
    const field = d.field.replace(/^shippingAddress\./, "");
    if (knownFields.includes(field)) {
      setError(field, { message: d.message });
      applied = true;
    }
  }
  return applied;
}
