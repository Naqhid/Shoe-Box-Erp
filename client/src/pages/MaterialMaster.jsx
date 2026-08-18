import { useEffect, useState } from "react";
import { api } from "../api";
import {
  PageHeader,
  Input,
  TableCard
} from "./Customers";

const empty = {
  MaterialCode: "",
  MaterialName: "",
  MaterialType: "",
  Unit: "KG",
  FSC: false,
  ReorderLevel: "",
  IsActive: true
};

function MaterialMaster() {

  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);

  const load = async () => {

    try {
      setRows(await api.get("/api/materials"));
    } catch (error) {
      alert(error.message);
    }

  };

  useEffect(() => {
    load();
  }, []);

  const change = e => {

    const { name, value, type, checked } = e.target;

    setForm({
      ...form,
      [name]:
        type === "checkbox"
          ? checked
          : value
    });

  };

  const save = async e => {

    e.preventDefault();

    try {

      if (editingId) {

        await api.put(
          `/api/materials/${editingId}`,
          form
        );

      } else {

        await api.post(
          "/api/materials",
          form
        );

      }

      setForm(empty);
      setEditingId(null);

      load();

    } catch (error) {

      alert(error.message);

    }

  };

  const edit = row => {

    setEditingId(row.Id);

    setForm({
      MaterialCode: row.MaterialCode || "",
      MaterialName: row.MaterialName || "",
      MaterialType: row.MaterialType || "",
      Unit: row.Unit || "KG",
      FSC: row.FSC,
      ReorderLevel: row.ReorderLevel || "",
      IsActive: row.IsActive
    });

  };

  const remove = async id => {

    if (!confirm("Delete material?")) return;

    try {

      await api.delete(`/api/materials/${id}`);

      load();

    } catch (error) {

      alert(error.message);

    }

  };

  return (
    <div>

      <PageHeader
        title="Material Master"
        description="Manage production materials"
      />

      <div className="form-card">

        <form onSubmit={save}>

          <div className="form-grid">

            <Input
              label="Material Code"
              name="MaterialCode"
              value={form.MaterialCode}
              onChange={change}
            />

            <Input
              label="Material Name"
              name="MaterialName"
              value={form.MaterialName}
              onChange={change}
              required
            />

            <Input
              label="Material Type"
              name="MaterialType"
              value={form.MaterialType}
              onChange={change}
            />

            <Input
              label="Unit"
              name="Unit"
              value={form.Unit}
              onChange={change}
            />

            <Input
              label="Reorder Level"
              name="ReorderLevel"
              type="number"
              value={form.ReorderLevel}
              onChange={change}
            />

            <label className="checkbox">

              <input
                type="checkbox"
                name="FSC"
                checked={form.FSC}
                onChange={change}
              />

              FSC Material

            </label>

          </div>

          <div className="form-actions">

            <button className="primary-button">
              {editingId ? "Update Material" : "Save Material"}
            </button>

          </div>

        </form>

      </div>

      <TableCard title="Material List">

        <table>

          <thead>

            <tr>
              <th>ID</th>
              <th>Code</th>
              <th>Material</th>
              <th>Type</th>
              <th>Unit</th>
              <th>FSC</th>
              <th>Reorder Level</th>
              <th>Actions</th>
            </tr>

          </thead>

          <tbody>

            {rows.map(row => (

              <tr key={row.Id}>

                <td>{row.Id}</td>
                <td>{row.MaterialCode}</td>
                <td>{row.MaterialName}</td>
                <td>{row.MaterialType}</td>
                <td>{row.Unit}</td>
                <td>{row.FSC ? "Yes" : "No"}</td>
                <td>{row.ReorderLevel}</td>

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

export default MaterialMaster;