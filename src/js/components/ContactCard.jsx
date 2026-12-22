import React from "react";
import PropTypes from "prop-types";

const initials = (name) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("");

const ContactCard = ({ contact, onEdit, onDelete }) => (
  <li className="list-group-item d-flex align-items-center justify-content-between px-0">
    <div className="d-flex align-items-center gap-3">
      {/* Initials instead of a remote avatar: no contact data leaves the app. */}
      <span className="avatar" aria-hidden="true">{initials(contact.full_name) || "?"}</span>
      <div>
        <div className="fw-semibold">{contact.full_name || "Unnamed"}</div>
        <div className="small text-muted">
          {[contact.email, contact.phone, contact.address].filter(Boolean).join(" · ")}
        </div>
      </div>
    </div>

    <div className="d-flex gap-2">
      <button
        className="btn btn-sm btn-outline-secondary"
        onClick={() => onEdit(contact)}
        aria-label={`Edit ${contact.full_name}`}
      >
        Edit
      </button>
      <button
        className="btn btn-sm btn-outline-danger"
        onClick={() => onDelete(contact.id)}
        aria-label={`Delete ${contact.full_name}`}
      >
        Delete
      </button>
    </div>
  </li>
);

ContactCard.propTypes = {
  contact: PropTypes.shape({
    id: PropTypes.number,
    full_name: PropTypes.string,
    email: PropTypes.string,
    phone: PropTypes.string,
    address: PropTypes.string,
  }).isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};

export default ContactCard;
