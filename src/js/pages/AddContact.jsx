// Página que sirve para agregar o editar contactos
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams, Link } from "react-router-dom";
import { getContacts, saveContact } from "../api.js";
import { validateContact } from "../validation.js";

// Empty form sirve para resetear el formulario
const emptyForm = { full_name: "", email: "", phone: "", address: "" };

// Funcion para agregar o editar contactos
const AddContact = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const fromState = location.state?.contact;

  // Estados de formulario, enviando y error
  const [form, setForm] = useState(emptyForm);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  // Carga el formulario con los datos del contacto
  useEffect(() => {
    const load = async () => {
      if (fromState) {
        setForm({
          full_name: fromState.full_name || "",
          email: fromState.email || "",
          phone: fromState.phone || "",
          address: fromState.address || "",
        });
      } else if (id) {
        try {
          const list = await getContacts();
          const c = list.find((x) => String(x.id) === String(id));
          if (c) setForm(c);
          else setError("This contact does not exist.");
        } catch (e) {
          setError(e.message || "The contact could not be loaded");
        }
      }
    };
    load();
  }, [id, fromState]); //se ejecuta cuando cambia el id o fromState

  // Actualiza el formulario
  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  // Envia el formulario a la API
  const onSubmit = async (e) => {
    e.preventDefault();
    if (enviando) return;
    setError("");
    setEnviando(true);

    try {
      
      const problem = validateContact(form, await getContacts(), id);
      if (problem) throw new Error(problem);

      await saveContact(form, id);
      navigate("/");
    } catch (e) {
      setError(e.message || "The contact could not be saved");
    } finally {
      setEnviando(false);
    }
  };

  // Pinta la pagina con el formulario
  return (
    <main className="bg-light min-vh-100 py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-6">
            <div className="card shadow-sm border-0">
              <div className="card-body p-4">
                <h2 className="h3 text-center mb-4">
                  {id ? "Edit contact" : "Add a new contact"}
                </h2>

                {/* Mensaje de error si algo falla */}
                {error && (
                  <div className="alert alert-danger py-2" role="alert">{error}</div>
                )}

                <form onSubmit={onSubmit} noValidate>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="full_name">Full Name</label>
                    <input
                      id="full_name"
                      name="full_name"
                      className="form-control"
                      value={form.full_name}
                      onChange={onChange}
                      placeholder="Ada Lovelace"
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label" htmlFor="email">Email</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      className="form-control"
                      value={form.email}
                      onChange={onChange}
                      placeholder="ada@example.com"
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label" htmlFor="phone">Phone</label>
                    <input
                      id="phone"
                      name="phone"
                      className="form-control"
                      value={form.phone}
                      onChange={onChange}
                      placeholder="+34 600 123 123"
                    />
                  </div>

                  <div className="mb-4">
                    <label className="form-label" htmlFor="address">Address</label>
                    <input
                      id="address"
                      name="address"
                      className="form-control"
                      value={form.address}
                      onChange={onChange}
                      placeholder="12 Example Street, Girona"
                    />
                  </div>

                  {/* Botón para guardar el contacto */}
                  <button
                    type="submit"
                    className="btn btn-primary w-100"
                    disabled={enviando}
                  >
                    {enviando ? "Saving…" : "Save"}
                  </button>

                  {/* Enlace para volver a la lista de contactos */}
                  <div className="mt-2 text-center">
                    <Link to="/">Back to contacts</Link>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default AddContact;
