const BASE = "";

export const api = async (path, options = {}) => {
  const token = localStorage.getItem("us_token");
  const res = await fetch(BASE + "/api" + path, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
};
