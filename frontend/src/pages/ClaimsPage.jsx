import React, { useEffect, useState } from "react";
import { api } from "../api/api";
import Modal from "../components/Modal";
import Badge from "../components/Badge";

const EMPTY = { claimNumber: "", policyId: "", amountClaimed: "", description: "", status: "Pending" };

export default function ClaimsPage() {
  const [claims, setClaims] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalMode, setModalMode] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState(null);

  const load = () => {
    setLoading(true);
    Promise.all([api.listClaims(), api.listPolicies()])
      .then(([c, p]) => { setClaims(c); setPolicies(p); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const policyNumber = (id) => policies.find((p) => p.id === id)?.policyNumber || "—";

  const remainingFor = (policyId, excludeClaimId = null) => {
    const policy = policies.find((p) => p.id === policyId);
    if (!policy) return null;
    const used = claims
      .filter((c) => c.policyId === policyId && c.status !== "Rejected" && c.id !== excludeClaimId)
      .reduce((sum, c) => sum + c.amountClaimed, 0);
    return policy.coverageAmount - used;
  };

  const openCreate = () => {
    setForm({ ...EMPTY, policyId: policies[0]?.id || "" });
    setEditingId(null);
    setFormError(null);
    setModalMode("create");
  };

  const openEdit = (c) => {
    setForm(c);
    setEditingId(c.id);
    setFormError(null);
    setModalMode("edit");
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError(null);
    try {
      const payload = { ...form, amountClaimed: Number(form.amountClaimed) };
      if (modalMode === "create") {
        await api.createClaim(payload);
      } else {
        await api.updateClaim(editingId, payload);
      }
      setModalMode(null);
      load();
    } catch (err) {
      setFormError(err.details ? err.details.join(" | ") : err.message);
    }
  };

  const remove = async (id) => {
    if (!confirm("Delete this claim?")) return;
    try {
      await api.deleteClaim(id);
      load();
    } catch (err) {
      alert(err.message);
    }
  };

  const remaining = form.policyId ? remainingFor(form.policyId, editingId) : null;

  return (
    <div>
      <div className="page-header">
        <h1>Claims</h1>
        <button className="btn btn-primary" onClick={openCreate} disabled={policies.length === 0}>+ New Claim</button>
      </div>

      {policies.length === 0 && !loading && (
        <div className="alert alert-info">Create a policy first before filing a claim.</div>
      )}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        {loading ? (
          <p className="muted">Loading...</p>
        ) : claims.length === 0 ? (
          <div className="empty-state">No claims filed yet.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Claim #</th><th>Policy</th><th>Amount</th><th>Date</th><th>Status</th><th></th>
              </tr>
            </thead>
            <tbody>
              {claims.map((c) => (
                <tr key={c.id}>
                  <td>{c.claimNumber}</td>
                  <td>{policyNumber(c.policyId)}</td>
                  <td>₹{c.amountClaimed.toLocaleString("en-IN")}</td>
                  <td>{c.dateOfClaim.slice(0, 10)}</td>
                  <td><Badge status={c.status} /></td>
                  <td style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => openEdit(c)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => remove(c.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalMode && (
        <Modal title={modalMode === "create" ? "New Claim" : "Edit Claim"} onClose={() => setModalMode(null)}>
          <form onSubmit={submit}>
            {formError && <div className="alert alert-error">{formError}</div>}
            <div className="form-grid">
              <div className="form-field">
                <label>Claim Number</label>
                <input required value={form.claimNumber} onChange={(e) => setForm({ ...form, claimNumber: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Policy</label>
                <select required value={form.policyId} onChange={(e) => setForm({ ...form, policyId: e.target.value })}>
                  {policies.map((p) => <option key={p.id} value={p.id}>{p.policyNumber} ({p.status})</option>)}
                </select>
              </div>
              <div className="form-field">
                <label>Amount Claimed (₹)</label>
                <input required type="number" min="1" value={form.amountClaimed} onChange={(e) => setForm({ ...form, amountClaimed: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  {["Pending", "Approved", "Rejected"].map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-field" style={{ gridColumn: "1 / -1" }}>
                <label>Description</label>
                <textarea required rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
            </div>
            {remaining !== null && (
              <p className="muted">Remaining coverage on this policy: ₹{remaining.toLocaleString("en-IN")}</p>
            )}
            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setModalMode(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary">{modalMode === "create" ? "Submit Claim" : "Save"}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
