import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, expect, it, vi } from "vitest";
import App from "../js/App";

let contacts;

// In-memory version of the API
beforeEach(() => {
  contacts = [{ id: 1, name: "Ada Lovelace", email: "ada@example.com", phone: "", address: "" }];
  vi.stubGlobal("confirm", () => true);
  vi.stubGlobal("fetch", async (url, { method, body } = {}) => {
    const id = Number(url.split("/contacts/")[1]);
    if (method === "POST") contacts.push({ id: 2, ...JSON.parse(body) });
    if (method === "PUT") contacts = contacts.map((c) => (c.id === id ? { id, ...JSON.parse(body) } : c));
    if (method === "DELETE") {
      contacts = contacts.filter((c) => c.id !== id);
      return new Response(null, { status: 204 });
    }
    return new Response(JSON.stringify(method === "GET" ? { contacts } : contacts.at(-1)));
  });
});

const renderApp = (path = "/") =>
  render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);

it("adds a contact", async () => {
  const user = userEvent.setup();
  renderApp("/new");
  await user.type(screen.getByLabelText("Full Name"), "Grace Hopper");
  await user.type(screen.getByLabelText("Email"), "grace@example.com");
  await user.click(screen.getByRole("button", { name: "Save" }));
  expect(await screen.findByText("Grace Hopper")).toBeInTheDocument();
});

it("rejects a repeated email", async () => {
  const user = userEvent.setup();
  renderApp("/new");
  await user.type(screen.getByLabelText("Full Name"), "Someone");
  await user.type(screen.getByLabelText("Email"), "ADA@example.com");
  await user.click(screen.getByRole("button", { name: "Save" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("already uses this email");
  expect(contacts).toHaveLength(1);
});

it("edits a contact opened by URL", async () => {
  const user = userEvent.setup();
  renderApp("/edit/1");
  const name = await screen.findByDisplayValue("Ada Lovelace");
  await user.clear(name);
  await user.type(name, "Ada Byron");
  await user.click(screen.getByRole("button", { name: "Save" }));
  expect(await screen.findByText("Ada Byron")).toBeInTheDocument();
});

it("deletes a contact", async () => {
  const user = userEvent.setup();
  renderApp();
  await user.click(await screen.findByRole("button", { name: "Delete Ada Lovelace" }));
  expect(await screen.findByText("No contacts yet.")).toBeInTheDocument();
});
