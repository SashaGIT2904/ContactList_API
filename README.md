# Contact List

Contact manager built with React. You can create, edit and delete contacts stored in a REST API.

[![CI](https://github.com/SashaGIT2904/ContactList_API/actions/workflows/ci.yml/badge.svg)](https://github.com/SashaGIT2904/ContactList_API/actions/workflows/ci.yml)

![Contact list with edit and delete buttons](docs/contacts.png)

**Built with:** React 18, React Router, Vite, Vitest and React Testing Library. Data is stored in the [4Geeks contact API](https://playground.4geeks.com/contact/docs).

## Features

- Create, read, update and delete contacts.
- Validation of required fields, email format and repeated emails.
- Server errors shown as readable messages.
- The agenda is created automatically on the first visit.

## Run it locally

You need Node.js 20 or later.

```bash
git clone https://github.com/SashaGIT2904/ContactList_API.git
cd ContactList_API
npm install
cp .env.example .env     # choose a name for your own agenda
npm start                # http://localhost:3000
```

> The API is a shared practice service without accounts. Anyone who knows the name of an agenda can read it, so do not store real contact details.

| Command | What it does |
| :-- | :-- |
| `npm test` | Runs the tests |
| `npm run lint` | Checks the code with ESLint |
| `npm run build` | Creates the production build |

## Structure

```text
src/
  js/
    api.js          every request to the server
    validation.js   form rules, with no dependency on React
    components/     contact card
    pages/          list and form
  test/             API client and user flow tests
```

## Design decisions

- **All requests go through one function.** Error handling is written once, and pages never deal with HTTP.
- **The agenda is created only after a 404.** A server failure is reported instead of being mistaken for a first visit.
- **Avatars use initials.** An earlier version sent each contact's email to an external image service.
- **The same form creates and edits.** The URL decides which, so an edit page also works when opened directly.

## Known limits

Repeated emails are checked in the browser, so two people saving at the same time could still create a duplicate. Only the server can prevent that.

---

Started from the [4Geeks Academy React template](https://github.com/4GeeksAcademy/react-hello).
