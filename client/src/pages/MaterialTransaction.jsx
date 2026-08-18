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
  ReelNo: "",
  ARKg: "",
  ConKgs: "",
  BalKg: "",
  BalInReel: "",
  MaterialDate: "",
  BoxName: "",
  Size: "",
  CutSize: "",
  Qty: "",
  Kgs: "",
  TopValue: "",
  BottomValue: "",
  ReelId: "",
  BoxId: ""
};

function MaterialTransaction({
  resource,
  title,
  description
}) {

  const [rows, setRows] = useState([]);
  const [reels, setReels] = useState([]);
  const [boxes, setBoxes] = useState([]);
  const [form, setForm] = useState(empty);

  const load = async () => {

    try {

      const [records, reelData, boxData] =
        await Promise.all([
          api.get(`/api/${resource}`),
          api.get("/api/reels"),
          api.get("/api/boxes")
        ]);

      setRows(records);
      setReels(reelData);
      setBoxes(boxData);

    } catch (error) {

      alert(error.message);

    }

  };

  useEffect(() => {
    load();
  }, [resource]);

  const change = e => {

    const { name, value } = e.target;

    const next = {
      ...form,
      [name]: value
    };

    if (name === "ReelId") {

      const reel =
        reels.find(
          r => r.Id === Number(value)
        );

      if (reel) {

        next.ReelNo = reel.ReelNo;
        next.GSM = reel.GSM;
        next.ARKg = reel.ARKg;
        next.BalKg = reel.CurrentBalKg;
        next.BalInReel = reel.CurrentBalReel;

      }

    }

    if (name === "BoxId") {

      const box =
        boxes.find(
          b => b.Id === Number(value)
        );

      if (box) {

        next.BoxName = box.BoxName;
        next.Size = box.Size;
        next.CutSize = box.CutSize;

      }

    }

    setForm(next);

  };

  const save = async e => {

    e.preventDefault();

    try {

      const data = {
        ...form,

        GSM: form.GSM
          ? Number(form.GSM)
          : null,

        ARKg: form.ARKg
          ? Number(form.ARKg)
          : null,

        ConKgs: form.ConKgs
          ? Number(form.ConKgs)
          : null,

        BalKg: form.BalKg
          ? Number(form.BalKg)
          : null,

        BalInReel: form.BalInReel
          ? Number(form.BalInReel)
          : null,

        Qty: form.Qty
          ? Number(form.Qty)
          : null,

        Kgs: form.Kgs
          ? Number(form.Kgs)
          : null,

        ReelId: form.ReelId
          ? Number(form.ReelId)
          : null,

        BoxId: form.BoxId
          ? Number(form.BoxId)
          : null
      };

      await api.post(
        `/api/${resource}`,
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
        title={title}
        description={description}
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

            <Select
              label="Reel"
              name="ReelId"
              value={form.ReelId}
              onChange={change}
            >

              <option value="">
                Select Reel
              </option>

              {reels.map(reel => (

                <option
                  key={reel.Id}
                  value={reel.Id}
                >
                  {reel.ReelNo}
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

            <Input
              label="AR / KG"
              name="ARKg"
              type="number"
              value={form.ARKg}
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
              label="BAL IN REEL"
              name="BalInReel"
              type="number"
              value={form.BalInReel}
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
              label="Cut Size"
              name="CutSize"
              value={form.CutSize}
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
              label="KGS"
              name="Kgs"
              type="number"
              value={form.Kgs}
              onChange={change}
            />

            <Input
              label="TOP"
              name="TopValue"
              value={form.TopValue}
              onChange={change}
            />

            <Input
              label="BOTTOM"
              name="BottomValue"
              value={form.BottomValue}
              onChange={change}
            />

          </div>

          <div className="form-actions">

            <button className="primary-button">
              Save Material
            </button>

          </div>

        </form>

      </div>

      <TableCard title={`${title} List`}>

        <table>

          <thead>

            <tr>
              <th>Bill</th>
              <th>GSM</th>
              <th>Reel</th>
              <th>AR/KG</th>
              <th>CON/KGS</th>
              <th>BAL KG</th>
              <th>Box</th>
              <th>Size</th>
              <th>Qty</th>
              <th>KGS</th>
              <th>Date</th>
            </tr>

          </thead>

          <tbody>

            {rows.map(row => (

              <tr key={row.Id}>

                <td>{row.BillNoDate}</td>
                <td>{row.GSM}</td>
                <td>{row.ReelNo}</td>
                <td>{row.ARKg}</td>
                <td>{row.ConKgs}</td>
                <td>{row.BalKg}</td>
                <td>{row.BoxName}</td>
                <td>{row.Size}</td>
                <td>{row.Qty}</td>
                <td>{row.Kgs}</td>
                <td>
                  {row.MaterialDate
                    ? String(row.MaterialDate).substring(0, 10)
                    : ""}
                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </TableCard>

    </div>
  );
}

export default MaterialTransaction;