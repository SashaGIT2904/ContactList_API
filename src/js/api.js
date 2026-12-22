// Client for the 4Geeks contact API (https://playground.4geeks.com/contact/docs)

const BASE = "https://playground.4geeks.com/contact";
const AGENDA = encodeURIComponent(import.meta.env.VITE_AGENDA_SLUG || "sasha");
const AGENDA_URL = `${BASE}/agendas/${AGENDA}`;

const parse = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

// The API reports errors as `msg`, `message` or `detail` (text or a list).
const errorMessage = (data, status) => {
  const detail = Array.isArray(data?.detail)
    ? data.detail.map((d) => d.msg).filter(Boolean).join(", ")
    : data?.detail;
  return data?.msg || data?.message || detail || `Request failed (HTTP ${status})`;
};

const request = async (url, { method = "GET", body } = {}) => {
  const res = await fetch(url, {
    method,
    ...(body && {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  });
  const data = parse(await res.text());
  if (!res.ok) {
    const error = new Error(errorMessage(data, res.status));
    error.status = res.status;
    throw error;
  }
  return data;
};

// The form works with `full_name`, the API with `name`.
const normalizeContact = (c) => ({
  id: c.id,
  full_name: c.name || "",
  email: c.email || "",
  phone: c.phone || "",
  address: c.address || "",
});

export const getContacts = async () => {
  try {
    const data = await request(`${AGENDA_URL}/contacts`);
    return (data?.contacts ?? []).map(normalizeContact);
  } catch (error) {
    if (error.status !== 404) throw error;
    // First visit: the agenda does not exist yet, so it is created empty.
    await request(AGENDA_URL, { method: "POST" });
    return [];
  }
};

export const saveContact = async (form, id) => {
  const body = {
    name: form.full_name.trim(),
    email: form.email.trim(),
    phone: form.phone.trim(),
    address: form.address.trim(),
  };
  const url = `${AGENDA_URL}/contacts`;
  const saved = id
    ? await request(`${url}/${encodeURIComponent(id)}`, { method: "PUT", body })
    : await request(url, { method: "POST", body });
  return normalizeContact(saved);
};

export const deleteContact = (id) =>
  request(`${AGENDA_URL}/contacts/${encodeURIComponent(id)}`, { method: "DELETE" });
