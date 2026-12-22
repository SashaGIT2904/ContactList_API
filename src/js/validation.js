const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** Returns the first problem found, or an empty string if the form is valid. */
export const validateContact = (form, contacts, currentId) => {
  const email = form.email.trim().toLowerCase();
  if (!form.full_name.trim()) return "Name is required.";
  if (!EMAIL.test(email)) return "Enter a valid email address.";
  const isTaken = contacts.some(
    (c) => c.email.toLowerCase() === email && String(c.id) !== String(currentId)
  );
  return isTaken ? "Another contact already uses this email." : "";
};
