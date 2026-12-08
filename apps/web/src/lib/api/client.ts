const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export async function apiClient<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers,
    },
  });

  if (response.status === 401 && typeof window !== "undefined") {
    localStorage.removeItem("accessToken");

    const currentPath = window.location.pathname;
    const locale = currentPath.split("/")[1];
    const validLocale = ["en", "vi"].includes(locale) ? locale : "en";

    if (!currentPath.endsWith("/login")) {
      window.location.replace(`/${validLocale}/login`);
    }

    throw new Error("Unauthorized");
  }

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null);

    const message =
      errorBody?.message ?? `API request failed: ${response.status}`;

    throw new Error(Array.isArray(message) ? message.join(", ") : message);
  }

  return response.json() as Promise<T>;
}
