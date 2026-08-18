import { useEffect, useState } from "react";
import { api } from "../api";
import {
  PageHeader,
  Input,
  Select,
  TableCard
} from "./Customers";

const empty = {
  ReelNo: "",
  PaperId: "",
  GSM: "",
  ARKg: "",
  CurrentBalKg: "",
  CurrentBalReel: "",
  BillNo: "",
  BillNoDate: "",
  FSC: "",
  ReelSize: "",
  WidthCM: "",
  LengthCM: "",
  StockType: "",
  QuantityKg: "",
  IsActive: true
};

function ReelMaster() {

  const [rows, setRows] = useState([]);
  const [papers, setPapers] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [fscFilter, setFscFilter] = useState("");
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);

  const load = async () => {

    try {

      const [reels, paperData] = await Promise.all([
        api.get("/api/reels"),
        api.get("/api/papers")
      ]);

      setRows(reels);
      setPapers(paperData);

    } catch (error) {

      alert(error.message);

    }

  };

  useEffect(() => {
    load();
  }, []);

  const change = e => {

    setForm({
      ...form,
      [e.target.name]: e.target.value
    });

  };

  const save = async e => {

    e.preventDefault();

    try {

      const data = {
        ...form,
        PaperId: form.PaperId ? Number(form.PaperId) : null,
        GSM: form.GSM ? Number(form.GSM) : null,
        ARKg: form.ARKg ? Number(form.ARKg) : null,
        CurrentBalKg: form.CurrentBalKg ? Number(form.CurrentBalKg) : null,
        CurrentBalReel: form.CurrentBalReel ? Number(form.CurrentBalReel) : null,
        WidthCM: form.WidthCM ? Number(form.WidthCM) : null,
        LengthCM: form.LengthCM ? Number(form.LengthCM) : null,
        QuantityKg: form.QuantityKg ? Number(form.QuantityKg) : null
      };

      if (editingId) {

        await api.put(
          `/api/reels/${editingId}`,
          data
        );

      } else {

        await api.post(
          "/api/reels",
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
      ReelNo: row.ReelNo || "",
      PaperId: row.PaperId || "",
      GSM: row.GSM || "",
      ARKg: row.ARKg || "",
      CurrentBalKg: row.CurrentBalKg || "",
      CurrentBalReel: row.CurrentBalReel || "",
      BillNo: row.BillNo || "",
      BillNoDate: row.BillNoDate || "",
      FSC: row.FSC || "",
      ReelSize: row.ReelSize || "",
      WidthCM: row.WidthCM || "",
      LengthCM: row.LengthCM || "",
      StockType: row.StockType || "",
      QuantityKg: row.QuantityKg || "",
      IsActive: row.IsActive
    });

  };

  const remove = async id => {

    if (!confirm("Delete reel?")) return;

    try {

      await api.delete(`/api/reels/${id}`);

      load();

    } catch (error) {

      alert(error.message);

    }

  };

  return (
    <div>

      <PageHeader
        title="Reel Master"
        description="Manage incoming paper reels"
      />

      <div className="form-card">

        <form onSubmit={save}>

          <div style={{ marginBottom: 8 }}>
            <label>FSC Filter: </label>
            <select value={fscFilter} onChange={e => setFscFilter(e.target.value)}>
              <option value="">All</option>
              <option value="FSC">FSC</option>
              <option value="Non-FSC">Non-FSC</option>
              <option value="Mixed">Mixed</option>
            </select>
          </div>

          <div className="form-grid">

            <Input
              label="Reel No"
              name="ReelNo"
              value={form.ReelNo}
              onChange={change}
              required
            />

            <Select
              label="Paper"
              name="PaperId"
              value={form.PaperId}
              onChange={change}
            >

              <option value="">
                Select Paper
              </option>

              {papers.map(p => (

                <option
                  key={p.Id}
                  value={p.Id}
                >
                  {p.PaperName}
                </option>

              ))}

            </Select>

            <Input
              label="GSM"
              name="GSM"
              type="number"
              value={form.GSM}
              onChange={change}
            />

            <Select
              label="FSC Type"
              name="FSC"
              value={form.FSC}
              onChange={change}
              required
            >
              <option value="">Select FSC Type</option>
              <option value="FSC">FSC</option>
              <option value="Non-FSC">Non-FSC</option>
              <option value="Mixed">Mixed</option>
            </Select>

            <Input
              label="Reel Size"
              name="ReelSize"
              value={form.ReelSize}
              onChange={change}
            />

            <Input
              label="Width (CM)"
              name="WidthCM"
              type="number"
              value={form.WidthCM}
              onChange={change}
            />

            <Input
              label="Length (CM)"
              name="LengthCM"
              type="number"
              value={form.LengthCM}
              onChange={change}
            />

            <Input
              label="AR / KG"
              name="ARKg"
              type="number"
              value={form.ARKg}
              onChange={change}
            />

            <Input
              label="Current Balance KG"
              name="CurrentBalKg"
              type="number"
              value={form.CurrentBalKg}
              onChange={change}
            />

            <Input
              label="Balance Reel"
              name="CurrentBalReel"
              type="number"
              value={form.CurrentBalReel}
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
              label="Quantity (KG)"
              name="QuantityKg"
              type="number"
              min="0"
              step="0.001"
              value={form.QuantityKg}
              onChange={change}
            />

            <Input
              label="Bill No"
              name="BillNo"
              value={form.BillNo}
              onChange={change}
            />

            <Input
              label="Bill No / Date"
              name="BillNoDate"
              value={form.BillNoDate}
              onChange={change}
            />

          </div>

          <div className="form-actions">

            <button className="primary-button">
              {editingId ? "Update Reel" : "Save Reel"}
            </button>

          </div>

        </form>

      </div>

      <TableCard title="Reel List">

        <table>

          <thead>

            <tr>
              <th>ID</th>
              <th>Reel No</th>
              <th>Paper</th>
                  <th>GSM</th>
                  <th>FSC</th>
                  <th>Reel Size</th>
                  <th>W (cm)</th>
                  <th>L (cm)</th>
                  <th>Stock Type</th>
                  <th>Qty (kg)</th>
                  <th>AR/KG</th>
                  <th>Balance KG</th>
                  <th>Balance Reel</th>
              <th>Actions</th>
            </tr>

          </thead>

          <tbody>

                {rows.filter(r => !fscFilter || (r.FSC === fscFilter)).map(row => (

              <tr key={row.Id}>

                <td>{row.Id}</td>
                <td>{row.ReelNo}</td>
                <td>{row.PaperName}</td>
                <td>{row.GSM}</td>
                <td>{row.FSC}</td>
                <td>{row.ReelSize}</td>
                <td>{row.WidthCM}</td>
                <td>{row.LengthCM}</td>
                <td>{row.StockType}</td>
                <td>{row.QuantityKg}</td>
                <td>{row.ARKg}</td>
                <td>{row.CurrentBalKg}</td>
                <td>{row.CurrentBalReel}</td>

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

export default ReelMaster;