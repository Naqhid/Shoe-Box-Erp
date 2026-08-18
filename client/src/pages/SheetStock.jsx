import { useEffect, useState } from "react";
import { api } from "../api";

import {
  PageHeader,
  Input,
  Select,
  TableCard
} from "./Customers";

const empty = {
  BillNoDate: "",
  GSM: "",
  Bundle: "",
  PerReam: "",
  TotReam: "",
  PerBundleSheet: "",
  TotSheet: "",
  Kgs: "",
  ConKgs: "",
  BalKg: "",
  BalSheets: "",
  MaterialDate: "",
  BoxName: "",
  Size: "",
  Qty: "",
  OutputKgs: "",
  TopBottom: "",
  BoxId: "",
  PaperId: ""
};

function SheetStock() {

  const [rows, setRows] = useState([]);
  const [boxes, setBoxes] = useState([]);
  const [papers, setPapers] = useState([]);
  const [form, setForm] = useState(empty);

  const load = async () => {

    try {

      const [
        stock,
        boxData,
        paperData
      ] = await Promise.all([
        api.get("/api/sheetstock"),
        api.get("/api/boxes"),
        api.get("/api/papers")
      ]);

      setRows(stock);
      setBoxes(boxData);
      setPapers(paperData);

    } catch (error) {

      alert(error.message);

    }

  };

  useEffect(() => {
    load();
  }, []);

  const change = e => {

    const { name, value } = e.target;

    const next = {
      ...form,
      [name]: value
    };

    if (name === "BoxId") {

      const box =
        boxes.find(
          b => b.Id === Number(value)
        );

      if (box) {

        next.BoxName = box.BoxName;
        next.Size = box.Size;

      }

    }

    if (
      name === "Bundle" ||
      name === "PerBundleSheet"
    ) {

      const bundle =
        Number(
          name === "Bundle"
            ? value
            : form.Bundle
        );

      const sheets =
        Number(
          name === "PerBundleSheet"
            ? value
            : form.PerBundleSheet
        );

      next.TotSheet =
        bundle * sheets;

    }

    if (
      name === "Bundle" ||
      name === "PerReam"
    ) {

      const bundle =
        Number(
          name === "Bundle"
            ? value
            : form.Bundle
        );

      const perReam =
        Number(
          name === "PerReam"
            ? value
            : form.PerReam
        );

      next.TotReam =
        bundle * perReam;

    }

    // compute output kgs when Qty/GSM or Paper changes
    if (name === 'Qty' || name === 'GSM' || name === 'PaperId') {
      const qty = Number(name === 'Qty' ? value : form.Qty) || 0;
      const gsm = Number(name === 'GSM' ? value : form.GSM) || 0;
      const paperId = name === 'PaperId' ? value : form.PaperId;

      const paper = papers.find(p => String(p.Id) === String(paperId));

      if (paper && qty > 0 && gsm > 0) {
        const width_m = (Number(paper.WidthCM) || 0) / 100;
        const length_m = (Number(paper.SheetLengthCM) || 0) / 100;
        const area_m2 = width_m * length_m;
        const grams_per_sheet = area_m2 * gsm;
        const kg_total = (grams_per_sheet * qty) / 1000;
        next.OutputKgs = Math.round((kg_total + Number.EPSILON) * 100) / 100;
      }

    }

    setForm(next);

  };

  const save = async e => {

    e.preventDefault();

    try {

      const numberFields = [
        "GSM",
        "Bundle",
        "PerReam",
        "TotReam",
        "PerBundleSheet",
        "TotSheet",
        "Kgs",
        "ConKgs",
        "BalKg",
        "BalSheets",
        "Qty",
        "OutputKgs"
      ];

      const data = {
        ...form
      };

      numberFields.forEach(field => {

        data[field] =
          form[field] === ""
            ? null
            : Number(form[field]);

      });

      data.BoxId =
        form.BoxId
          ? Number(form.BoxId)
          : null;

      data.PaperId =
        form.PaperId
          ? Number(form.PaperId)
          : null;

      await api.post(
        "/api/sheetstock",
        data
      );

      setForm(empty);

      load();

    } catch (error) {

      alert(error.message);

    }

  };

  return (
    <div>

      <PageHeader
        title="Sheet Stock"
        description="Manage converted sheet stock"
      />

      <div className="form-card">

        <form onSubmit={save}>

          <div className="form-grid">

            <Input
              label="Bill No / Date"
              name="BillNoDate"
              value={form.BillNoDate}
              onChange={change}
            />

            <Input
              label="GSM"
              name="GSM"
              type="number"
              value={form.GSM}
              onChange={change}
            />

            <Input
              label="Bundle"
              name="Bundle"
              type="number"
              value={form.Bundle}
              onChange={change}
            />

            <Input
              label="Per Ream"
              name="PerReam"
              type="number"
              value={form.PerReam}
              onChange={change}
            />

            <Input
              label="Total Ream"
              name="TotReam"
              type="number"
              value={form.TotReam}
              onChange={change}
            />

            <Input
              label="Per Bundle Sheet"
              name="PerBundleSheet"
              type="number"
              value={form.PerBundleSheet}
              onChange={change}
            />

            <Input
              label="Total Sheet"
              name="TotSheet"
              type="number"
              value={form.TotSheet}
              onChange={change}
            />

            <Input
              label="KGS"
              name="Kgs"
              type="number"
              value={form.Kgs}
              onChange={change}
            />

            <Input
              label="CON / KGS"
              name="ConKgs"
              type="number"
              value={form.ConKgs}
              onChange={change}
            />

            <Input
              label="BAL KG"
              name="BalKg"
              type="number"
              value={form.BalKg}
              onChange={change}
            />

            <Input
              label="BAL SHEETS"
              name="BalSheets"
              type="number"
              value={form.BalSheets}
              onChange={change}
            />

            <Input
              label="Date"
              name="MaterialDate"
              type="date"
              value={form.MaterialDate}
              onChange={change}
            />

            <Select
              label="Box"
              name="BoxId"
              value={form.BoxId}
              onChange={change}
            >

              <option value="">
                Select Box
              </option>

              {boxes.map(box => (

                <option
                  key={box.Id}
                  value={box.Id}
                >
                  {box.BoxName}
                </option>

              ))}

            </Select>

            <Select
              label="Paper"
              name="PaperId"
              value={form.PaperId}
              onChange={change}
            >

              <option value="">
                Select Paper
              </option>

              {papers.map(paper => (

                <option
                  key={paper.Id}
                  value={paper.Id}
                >
                  {paper.PaperName}
                </option>

              ))}

            </Select>

            <Input
              label="Box Name"
              name="BoxName"
              value={form.BoxName}
              onChange={change}
            />

            <Input
              label="Size"
              name="Size"
              value={form.Size}
              onChange={change}
            />

            <Input
              label="Qty"
              name="Qty"
              type="number"
              value={form.Qty}
              onChange={change}
            />

            <Input
              label="Output KGS"
              name="OutputKgs"
              type="number"
              value={form.OutputKgs}
              onChange={change}
            />

            <Input
              label="Top & Bottom"
              name="TopBottom"
              value={form.TopBottom}
              onChange={change}
            />

          </div>

          <div className="form-actions">

            <button className="primary-button">
              Save Sheet Stock
            </button>

          </div>

        </form>

      </div>

      <TableCard title="Sheet Stock List">

        <table>

          <thead>

            <tr>
              <th>Bill</th>
              <th>GSM</th>
              <th>Bundle</th>
              <th>Per Ream</th>
              <th>Total Ream</th>
              <th>Total Sheets</th>
              <th>KGS</th>
              <th>Balance KG</th>
              <th>Box</th>
              <th>Size</th>
              <th>Qty</th>
            </tr>

          </thead>

          <tbody>

            {rows.map(row => (

              <tr key={row.Id}>

                <td>{row.BillNoDate}</td>
                <td>{row.GSM}</td>
                <td>{row.Bundle}</td>
                <td>{row.PerReam}</td>
                <td>{row.TotReam}</td>
                <td>{row.TotSheet}</td>
                <td>{row.Kgs}</td>
                <td>{row.BalKg}</td>
                <td>{row.BoxName}</td>
                <td>{row.Size}</td>
                <td>{row.Qty}</td>

              </tr>

            ))}

          </tbody>

        </table>

      </TableCard>

    </div>
  );
}

export default SheetStock;