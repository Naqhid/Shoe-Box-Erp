import { useEffect, useState } from "react";
import { api } from "../api";
import {
  PageHeader,
  Input,
  Select,
  SearchableSelect,
  TableCard
} from "./Customers";

const empty = {
  BoxCode: "",
  BoxName: "",
  Size: "",
  CutSize: "",
  LengthMM: "",
  WidthMM: "",
  HeightMM: "",
  BoxType: "",
  CustomerId: "",
  PaperId: "",
  PaperCategory: "",
  MaterialXId: "",
  BoxSizeNo: "",
  Quantity: "",
  ImagePath: "",
  IsActive: true
};

function BoxMaster() {

  const [rows, setRows] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [papers, setPapers] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);

  const load = async () => {

    try {

      const [boxes, customerData, paperData, materialData] = await Promise.all([
        api.get("/api/boxes"),
        api.get("/api/customers"),
        api.get("/api/papers"),
        api.get("/api/materials")
      ]);

      setRows(boxes);
      setCustomers(customerData);
      setPapers(paperData);
      setMaterials(materialData);

    } catch (error) {

      alert(error.message);

    }
  };

  useEffect(() => {
    load();
  }, []);

  const change = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value
    });

  };

  useEffect(() => {
    // auto-generate BoxSizeNo when dimensions change
    const l = Number(form.LengthMM);
    const w = Number(form.WidthMM);
    const h = Number(form.HeightMM);
    if (l > 0 && w > 0 && h > 0) {
      setForm(f => ({ ...f, BoxSizeNo: `${l}x${w}x${h}-mm` }));
    } else if (form.BoxSizeNo) {
      setForm(f => ({ ...f, BoxSizeNo: "" }));
    }
  }, [form.LengthMM, form.WidthMM, form.HeightMM]);

  const save = async (e) => {

    e.preventDefault();

    try {

      const data = {
        ...form,
        CustomerId: form.CustomerId ? Number(form.CustomerId) : null,
        PaperId: form.PaperId ? Number(form.PaperId) : null,
        MaterialXId: form.MaterialXId ? Number(form.MaterialXId) : null,
        LengthMM: form.LengthMM ? Number(form.LengthMM) : null,
        WidthMM: form.WidthMM ? Number(form.WidthMM) : null,
        HeightMM: form.HeightMM ? Number(form.HeightMM) : null,
        Quantity: form.Quantity ? Number(form.Quantity) : null
      };

      if (editingId) {
        await api.put(`/api/boxes/${editingId}`, data);
      } else {
        await api.post("/api/boxes", data);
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
      BoxCode: row.BoxCode || "",
      BoxName: row.BoxName || "",
      Size: row.Size || "",
      CutSize: row.CutSize || "",
      LengthMM: row.LengthMM || "",
      WidthMM: row.WidthMM || "",
      HeightMM: row.HeightMM || "",
      BoxType: row.BoxType || row.TopBottom || "",
      CustomerId: row.CustomerId || "",
      PaperId: row.PaperId || "",
      PaperCategory: row.PaperCategory || "",
      MaterialXId: row.MaterialXId || "",
      BoxSizeNo: row.BoxSizeNo || "",
      Quantity: row.Quantity || "",
      ImagePath: row.ImagePath || "",
      IsActive: row.IsActive
    });

  };

  const remove = async (id) => {

    if (!confirm("Delete box?")) return;

    try {

      await api.delete(`/api/boxes/${id}`);

      load();

    } catch (error) {

      alert(error.message);

    }
  };

  return (
    <div>

      <PageHeader
        title="Box Master"
        description="Define shoe box specifications"
      />

      <div className="form-card">

        <form onSubmit={save}>

          <div className="form-grid">

            <Input
              label="Box Code"
              name="BoxCode"
              value={form.BoxCode}
              onChange={change}
            />

            <Input
              label="Box Name"
              name="BoxName"
              value={form.BoxName}
              onChange={change}
              required
            />

            <Select
              label="Customer / Brand"
              name="CustomerId"
              value={form.CustomerId}
              onChange={change}
            >
              <option value="">
                Select Customer
              </option>

              {customers.map(c => (
                <option
                  key={c.Id}
                  value={c.Id}
                >
                  {c.CustomerName}
                </option>
              ))}

            </Select>

            <SearchableSelect
              label="Paper Material"
              name="PaperId"
              value={form.PaperId}
              onChange={(e) => {
                change(e);
                const paper = papers.find(p => String(p.Id) === String(e.target.value));
                setForm(f => ({ ...f, PaperId: e.target.value, PaperCategory: paper?.Category || "" }));
              }}
              options={papers}
              getLabel={p => p.PaperName}
            />

            <Input
              label="Paper Category"
              name="PaperCategory"
              value={form.PaperCategory}
              onChange={change}
              readOnly
            />

            <SearchableSelect
              label="Material X"
              name="MaterialXId"
              value={form.MaterialXId}
              onChange={change}
              options={materials}
              getLabel={m => m.MaterialName}
            />

            <Input
              label="Size"
              name="Size"
              value={form.Size}
              onChange={change}
            />

            <Input
              label="Cut Size"
              name="CutSize"
              value={form.CutSize}
              onChange={change}
            />

            <Input
              label="Length (MM)"
              name="LengthMM"
              type="number"
              value={form.LengthMM}
              onChange={change}
            />

            <Input
              label="Width (MM)"
              name="WidthMM"
              type="number"
              value={form.WidthMM}
              onChange={change}
            />

            <Input
              label="Height (MM)"
              name="HeightMM"
              type="number"
              value={form.HeightMM}
              onChange={change}
            />

            <Select
              label="Box Type"
              name="BoxType"
              value={form.BoxType}
              onChange={change}
              required
            >
              <option value="">Select Box Type</option>
              <option value="Top">Top</option>
              <option value="Bottom">Bottom</option>
              <option value="Self Fold">Self Fold</option>
            </Select>

            <Input
              label="Box Size No"
              name="BoxSizeNo"
              value={form.BoxSizeNo}
              onChange={change}
              readOnly
            />

            <Input
              label="Quantity"
              name="Quantity"
              type="number"
              value={form.Quantity}
              onChange={change}
              min="0"
            />

          </div>

          <div className="form-actions">

            <button className="primary-button">
              {editingId ? "Update Box" : "Save Box"}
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

      <TableCard title="Box List">

        <table>

          <thead>

            <tr>
              <th>ID</th>
              <th>Code</th>
              <th>Box Name</th>
              <th>Customer</th>
              <th>Size</th>
              <th>Cut Size</th>
              <th>Dimensions</th>
              <th>Actions</th>
            </tr>

          </thead>

          <tbody>

            {rows.map(row => (

              <tr key={row.Id}>

                <td>{row.Id}</td>
                <td>{row.BoxCode}</td>
                <td>{row.BoxName}</td>
                <td>{row.CustomerName}</td>
                <td>{row.Size}</td>
                <td>{row.CutSize}</td>

                <td>
                  {row.LengthMM} × {row.WidthMM} × {row.HeightMM}
                </td>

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

export default BoxMaster;