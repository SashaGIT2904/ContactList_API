import { beforeEach, expect, it, vi } from "vitest";
import { getContacts, saveContact } from "../js/api";

const reply = (body, status = 200) =>
  new Response(typeof body === "string" ? body : JSON.stringify(body), { status });

const form = { full_name: " Ada Lovelace ", email: "ada@example.com", phone: "", address: "" };

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn());
});

it("creates the agenda on the first visit", async () => {
  fetch
    .mockResolvedValueOnce(reply({ detail: "Agenda doesn't exist" }, 404))
    .mockResolvedValueOnce(reply({ slug: "sasha" }, 201));
  expect(await getContacts()).toEqual([]);
  expect(fetch.mock.calls[1][1].method).toBe("POST");
});

it("does not create an agenda when the server fails", async () => {
  fetch.mockResolvedValue(reply("<h1>Oops</h1>", 500));
  await expect(getContacts()).rejects.toThrow("Request failed (HTTP 500)");
  expect(fetch).toHaveBeenCalledTimes(1);
});

it("shows readable validation errors instead of raw JSON", async () => {
  fetch.mockResolvedValue(reply({ detail: [{ msg: "invalid email" }] }, 422));
  await expect(saveContact(form)).rejects.toThrow(/^invalid email$/);
});

it.each([
  [undefined, "POST", /\/contacts$/],
  [7, "PUT", /\/contacts\/7$/],
])("with id %s sends %s", async (id, method, url) => {
  fetch.mockResolvedValue(reply({ id: 7, name: "Ada Lovelace", email: form.email }));
  const saved = await saveContact(form, id);
  expect(saved.full_name).toBe("Ada Lovelace");
  expect(fetch.mock.calls[0][0]).toMatch(url);
  expect(fetch.mock.calls[0][1].method).toBe(method);
  expect(JSON.parse(fetch.mock.calls[0][1].body).name).toBe("Ada Lovelace");
});
