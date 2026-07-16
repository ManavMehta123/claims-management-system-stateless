import React, { useEffect, useState } from "react";
import { api } from "../api/api";
import Modal from "../components/Modal";

const EMPTY = { name: "", email: "", phone: "", address: "", dateOfBirth: "" };

export default function PolicyholdersPage() {
  const [holders, setHolders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalMode, setModalMode] = useState(null); // "create" | "edit" | null
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState(null);

  const load = () => {
    setLoading(true);
    api
      .listPolicyholders()
      .then(setHolders)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCreate = () => {
    setForm(EMPTY);
    setEditingId(null);
    setFormError(null);
    setModalMode("create");
  };

  const openEdit = (holder) => {
    setForm({ ...holder, dateOfBirth: holder.dateOfBirth ? holder.dateOfBirth.slice(0, 10) : "" });
    setEditingId(holder.id);
    setFormError(null);
    setModalMode("edit");
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError(null);
    try {
      const payload = { ...form };
      if (!payload.dateOfBirth) delete payload.dateOfBirth;
      if (modalMode === "create") {
        await api.createPolicyholder(payload);
      } else {
        await api.updatePolicyholder(editingId, payload);
      }
      setModalMode(null);
      load();
    } catch (err) {
      setFormError(err.details ? err.details.join(" | ") : err.message);
    }
  };

  const remove = async (id) => {
    if (!confirm("Delete this policyholder?")) return;
    try {
      await api.deletePolicyholder(id);
      load();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Policyholders</h1>
        <button className="btn btn-primary" onClick={openCreate}>+ New Policyholder</button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        {loading ? (
          <p className="muted">Loading...</p>
        ) : holders.length === 0 ? (
          <div className="empty-state">No policyholders yet. Create one to get started.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th><th>Email</th><th>Phone</th><th>Address</th><th></th>
              </tr>
            </thead>
            <tbody>
              {holders.map((h) => (
                <tr key={h.id}>
                  <td>{h.name}</td>
                  <td>{h.email}</td>
                  <td>{h.phone}</td>
                  <td>{h.address}</td>
                  <td style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => openEdit(h)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => remove(h.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalMode && (
        <Modal title={modalMode === "create" ? "New Policyholder" : "Edit Policyholder"} onClose={() => setModalMode(null)}>
          <form onSubmit={submit}>
            {formError && <div className="alert alert-error">{formError}</div>}
            <div className="form-grid">
              <div className="form-field">
                <label>Name</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Email</label>
                <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Phone</label>
                <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Date of Birth</label>
                <input type="date" value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} />
              </div>
              <div className="form-field" style={{ gridColumn: "1 / -1" }}>
                <label>Address</label>
                <textarea required rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </div>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setModalMode(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary">{modalMode === "create" ? "Create" : "Save"}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
