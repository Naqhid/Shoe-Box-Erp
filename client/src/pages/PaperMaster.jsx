import { useEffect, useState } from "react";
import { api } from "../api";
import {
  PageHeader,
  Input,
  Select,
  TableCard
} from "./Customers";

const empty = {
  PaperCode: "",
  PaperName: "",
  WidthCM: "",
  SheetLengthCM: "",
  GSM: "",
  StockType: "",
  FSC: false,
  SupplierId: "",
  Category: "",
  IsActive: true
};

function PaperMaster() {

  const [rows, setRows] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);

  const load = async () => {

    try {

      const [papers, supplierData] =
        await Promise.all([
          api.get("/api/papers"),
          api.get("/api/suppliers")
        ]);

      setRows(papers);
      setSuppliers(supplierData);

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
      [name]:
        type === "checkbox"
          ? checked
          : value
    });

  };

  const save = async (e) => {

    e.preventDefault();

    try {

      const data = {
        ...form,
        SupplierId: form.SupplierId
          ? Number(form.SupplierId)
          : null
      };

      if (editingId) {

        await api.put(
          `/api/papers/${editingId}`,
          data
        );

      } else {

        await api.post(
          "/api/papers",
          data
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
      PaperCode: row.PaperCode || "",
      PaperName: row.PaperName || "",
      WidthCM: row.WidthCM || "",
      SheetLengthCM: row.SheetLengthCM || "",
      GSM: row.GSM || "",
      StockType: row.StockType || "",
      FSC: row.FSC,
      SupplierId: row.SupplierId || "",
      Category: row.Category || "",
      IsActive: row.IsActive
    });

  };

  const remove = async id => {

    if (!confirm("Delete paper?")) return;

    try {

      await api.delete(`/api/papers/${id}`);

      load();

    } catch (error) {

      alert(error.message);

    }
  };

  return (
    <div>

      <PageHeader
        title="Paper Master"
        description="Manage paper and board specifications"
      />

      <div className="form-card">

        <form onSubmit={save}>

          <div className="form-grid">

            <Input
              label="Paper Code"
              name="PaperCode"
              value={form.PaperCode}
              onChange={change}
            />

            <Input
              label="Paper Name"
              name="PaperName"
              value={form.PaperName}
              onChange={change}
              required
            />

            <Input
              label="Width (CM)"
              name="WidthCM"
              type="number"
              value={form.WidthCM}
              onChange={change}
            />

            <Input
              label="Sheet Length (CM)"
              name="SheetLengthCM"
              type="number"
              value={form.SheetLengthCM}
              onChange={change}
            />

            <Input
              label="GSM"
              name="GSM"
              type="number"
              value={form.GSM}
              onChange={change}
            />

            <Select
              label="Stock Type"
              name="StockType"
              value={form.StockType}
              onChange={change}
              required
            >
              <option value="">Select Stock Type</option>
              <option value="White">White</option>
              <option value="Natural">Natural</option>
              <option value="Grey">Grey</option>
              <option value="Other">Other</option>
            </Select>

            <Input
              label="Paper Category"
              name="Category"
              value={form.Category || ""}
              onChange={change}
            />

            <Select
              label="Supplier"
              name="SupplierId"
              value={form.SupplierId}
              onChange={change}
            >

              <option value="">
                Select Supplier
              </option>

              {suppliers.map(s => (
                <option
                  key={s.Id}
                  value={s.Id}
                >
                  {s.SupplierName}
                </option>
              ))}

            </Select>

            <label className="checkbox">

              <input
                type="checkbox"
                name="FSC"
                checked={form.FSC}
                onChange={change}
              />

              FSC Paper

            </label>

          </div>

          <div className="form-actions">

            <button className="primary-button">
              {editingId ? "Update Paper" : "Save Paper"}
            </button>

          </div>

        </form>

      </div>

      <TableCard title="Paper List">

        <table>

          <thead>
            <tr>
              <th>Code</th>
              <th>Paper</th>
              <th>Width</th>
              <th>GSM</th>
              <th>Stock Type</th>
              <th>Category</th>
              <th>FSC</th>
              <th>Supplier</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>

            {rows.map(row => (

              <tr key={row.Id}>

                <td>{row.PaperCode}</td>
                <td>{row.PaperName}</td>
                <td>{row.WidthCM}</td>
                <td>{row.GSM}</td>
                <td>{row.StockType}</td>
                <td>{row.Category}</td>
                <td>{row.FSC ? "Yes" : "No"}</td>
                <td>{row.SupplierName}</td>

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

export default PaperMaster;