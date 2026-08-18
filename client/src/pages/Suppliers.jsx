import { useEffect, useState } from "react";
import { api } from "../api";
import {
  PageHeader,
  Input,
  TableCard
} from "./Customers";

const empty = {
  SupplierCode: "",
  SupplierName: "",
  Address: "",
  Phone: "",
  ContactPerson: "",
  IsActive: true
};

function Suppliers() {

  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);

  const load = async () => {
    try {
      setRows(await api.get("/api/suppliers"));
    } catch (error) {
      alert(error.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const change = (e) => {

    const { name, value, type, checked } = e.target;

    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value
    });
  };

  const save = async (e) => {

    e.preventDefault();

    try {

      if (editingId) {
        await api.put(`/api/suppliers/${editingId}`, form);
      } else {
        await api.post("/api/suppliers", form);
      }

      setForm(empty);
      setEditingId(null);

      load();

    } catch (error) {
      alert(error.message);
    }
  };

  const edit = (row) => {

    setEditingId(row.Id);

    setForm({
      SupplierCode: row.SupplierCode || "",
      SupplierName: row.SupplierName || "",
      Address: row.Address || "",
      Phone: row.Phone || "",
      ContactPerson: row.ContactPerson || "",
      IsActive: row.IsActive
    });
  };

  const remove = async (id) => {

    if (!confirm("Delete supplier?")) return;

    try {
      await api.delete(`/api/suppliers/${id}`);
      load();
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div>

      <PageHeader
        title="Suppliers"
        description="Manage paper and material suppliers"
      />

      <div className="form-card">

        <form onSubmit={save}>

          <div className="form-grid">

            <Input
              label="Supplier Code"
              name="SupplierCode"
              value={form.SupplierCode}
              onChange={change}
            />

            <Input
              label="Supplier Name"
              name="SupplierName"
              value={form.SupplierName}
              onChange={change}
              required
            />

            <Input
              label="Phone"
              name="Phone"
              value={form.Phone}
              onChange={change}
            />

            <Input
              label="Contact Person"
              name="ContactPerson"
              value={form.ContactPerson}
              onChange={change}
            />

            <Input
              label="Address"
              name="Address"
              value={form.Address}
              onChange={change}
              wide
            />

          </div>

          <div className="form-actions">

            <button className="primary-button">
              {editingId ? "Update Supplier" : "Save Supplier"}
            </button>

            {editingId && (
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  setForm(empty);
                  setEditingId(null);
                }}
              >
                Cancel
              </button>
            )}

          </div>

        </form>

      </div>

      <TableCard title="Supplier List">

        <table>

          <thead>
            <tr>
              <th>ID</th>
              <th>Code</th>
              <th>Supplier</th>
              <th>Phone</th>
              <th>Contact</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>

            {rows.map(row => (

              <tr key={row.Id}>

                <td>{row.Id}</td>
                <td>{row.SupplierCode}</td>
                <td>{row.SupplierName}</td>
                <td>{row.Phone}</td>
                <td>{row.ContactPerson}</td>

                <td>

                  <button
                    className="small-button"
                    onClick={() => edit(row)}
                  >
                    Edit
                  </button>

                  <button
                    className="small-button danger"
                    onClick={() => remove(row.Id)}
                  >
                    Delete
                  </button>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </TableCard>

    </div>
  );
}

export default Suppliers;