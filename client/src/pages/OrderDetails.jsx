import { useEffect, useState } from "react";
import { api } from "../api";
import {
  PageHeader,
  Input,
  Select,
  TableCard
} from "./Customers";

const empty = {
  CustomerId: "",
  BoxId: "",
  Brand: "",
  BoxSize: "",
  Material: "",
  OrderStatus: "Pending",
  PODate: "",
  PONo: "",
  OrderQty: "",
  DispatchDate: "",
  InvoiceNo: "",
  DispatchQty: "",
  Quantity: "",
  Price: "",
  ImagePath: "",
  DueDate: "",
  BoxType: "",
  Dimensions: "",
  BoxMaterial: "",
  PaperCategory: ""
};

function OrderDetails() {

  const [rows, setRows] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [boxes, setBoxes] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [uploading, setUploading] = useState(false);

  const load = async () => {

    try {

      const [orders, customerData, boxData] =
        await Promise.all([
          api.get("/api/orders"),
          api.get("/api/customers"),
          api.get("/api/boxes")
        ]);

      setRows(orders);
      setCustomers(customerData);
      setBoxes(boxData);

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

    if (name === "CustomerId") {

      const customer =
        customers.find(
          c => c.Id === Number(value)
        );

      if (customer) {
        next.Brand = customer.CustomerName;
      }

    }

    if (name === "BoxId") {
      const box = boxes.find(b => b.Id === Number(value));
      if (box) {
        next.BoxSize = box.BoxSizeNo || box.Size || "";
        next.Material = box.MaterialXName || box.PaperName || "";
        next.BoxMaterial = box.PaperName || "";
        next.PaperCategory = box.PaperCategory || "";
        next.BoxType = box.BoxType || "";
        next.Dimensions = [box.LengthMM, box.WidthMM, box.HeightMM].every(v => v != null && v !== "")
          ? `${box.LengthMM} × ${box.WidthMM} × ${box.HeightMM} mm`
          : "";
        next.StockType = box.StockType || "";
      } else {
        next.BoxSize = "";
        next.Material = "";
        next.BoxMaterial = "";
        next.PaperCategory = "";
        next.BoxType = "";
        next.Dimensions = "";
      }
    }

    setForm(next);

  };

  const save = async e => {

    e.preventDefault();

    try {

      const data = {
        ...form,

        CustomerId: form.CustomerId
          ? Number(form.CustomerId)
          : null,

        BoxId: form.BoxId
          ? Number(form.BoxId)
          : null,

        OrderQty: form.OrderQty
          ? Number(form.OrderQty)
          : 0,

        Quantity: form.Quantity ? Number(form.Quantity) : null,

        Price: form.Price ? Number(form.Price) : null,

        DispatchQty: form.DispatchQty
          ? Number(form.DispatchQty)
          : 0
      };

      if (editingId) {

        await api.put(
          `/api/orders/${editingId}`,
          data
        );

      } else {

        await api.post(
          "/api/orders",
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

    const box = boxes.find(b => b.Id === Number(row.BoxId));

    setForm({
      CustomerId: row.CustomerId || "",
      BoxId: row.BoxId || "",
      Brand: row.Brand || "",
      BoxSize: row.BoxSize || box?.BoxSizeNo || box?.Size || "",
      Material: row.Material || box?.MaterialXName || box?.PaperName || "",
      BoxType: box?.BoxType || "",
      Dimensions: box && [box.LengthMM, box.WidthMM, box.HeightMM].every(v => v != null && v !== "")
        ? `${box.LengthMM} × ${box.WidthMM} × ${box.HeightMM} mm` : "",
      BoxMaterial: box?.PaperName || "",
      PaperCategory: box?.PaperCategory || "",
      OrderStatus: row.OrderStatus || "Pending",
      PODate: row.PODate
        ? row.PODate.substring(0, 10)
        : "",
      PONo: row.PONo || "",
      OrderQty: row.OrderQty || "",
      DispatchDate: row.DispatchDate
        ? row.DispatchDate.substring(0, 10)
        : "",
      InvoiceNo: row.InvoiceNo || "",
      DispatchQty: row.DispatchQty || "",
      Quantity: row.Quantity || "",
      Price: row.Price || "",
      ImagePath: row.ImagePath || "",
      DueDate: row.DueDate ? row.DueDate.substring(0,10) : ""
    });

  };

  const remove = async id => {

    if (!confirm("Delete order?")) return;

    try {

      await api.delete(`/api/orders/${id}`);

      load();

    } catch (error) {

      alert(error.message);

    }

  };

  return (
    <div>

      <PageHeader
        title="Order Details"
        description="Manage customer shoe box orders"
      />

      <div className="form-card">

        <form onSubmit={save}>

          <div className="form-grid">

            <Select
              label="Customer"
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

            <Select
              label="Box"
              name="BoxId"
              value={form.BoxId}
              onChange={change}
            >

              <option value="">
                Select Box
              </option>

              {boxes.map(b => (

                <option
                  key={b.Id}
                  value={b.Id}
                >
                  {b.BoxName}
                </option>

              ))}

            </Select>

            <Input
              label="Brand"
              name="Brand"
              value={form.Brand}
              onChange={change}
            />

            <Input
              label="Box Size"
              name="BoxSize"
              value={form.BoxSize}
              onChange={change}
            />

            <Input
              label="Material"
              name="Material"
              value={form.Material}
              onChange={change}
            />

            <Input label="Box Type" name="BoxType" value={form.BoxType || ""} readOnly />
            <Input label="Dimensions" name="Dimensions" value={form.Dimensions || ""} readOnly />
            <Input label="Paper Material" name="BoxMaterial" value={form.BoxMaterial || ""} readOnly />
            <Input label="Paper Category" name="PaperCategory" value={form.PaperCategory || ""} readOnly />

            <Input
              label="P.O. No"
              name="PONo"
              value={form.PONo}
              onChange={change}
            />

            <Input
              label="P.O. Date"
              name="PODate"
              type="date"
              value={form.PODate}
              onChange={change}
            />

            <Input
              label="Order Qty"
              name="OrderQty"
              type="number"
              value={form.OrderQty}
              onChange={change}
            />

            <Input
              label="Quantity"
              name="Quantity"
              type="number"
              value={form.Quantity}
              onChange={change}
            />

            <Input
              label="Price"
              name="Price"
              type="number"
              step="0.01"
              value={form.Price}
              onChange={change}
            />

            <Input
              label="Due Date"
              name="DueDate"
              type="date"
              value={form.DueDate}
              onChange={change}
            />

            <div className="file-input">
              <label>Image</label>
              <input type="file" accept="image/jpeg,image/png" onChange={async (e) => {
                const f = e.target.files[0];
                if (!f) return;
                if (!['image/jpeg', 'image/png'].includes(f.type)) {
                  alert('Only JPG and PNG images are allowed.');
                  e.target.value = '';
                  return;
                }
                if (f.size > 5 * 1024 * 1024) {
                  alert('Image must be 5 MB or smaller.');
                  e.target.value = '';
                  return;
                }
                try {
                  setUploading(true);
                  const fd = new FormData();
                  fd.append('file', f);
                  const res = await fetch('/api/upload', { method: 'POST', body: fd });
                  const data = await res.json();
                  if (!res.ok) throw new Error(data.error || 'Upload failed');
                  setForm(prev => ({ ...prev, ImagePath: data.path }));
                } catch (error) {
                  alert(error.message);
                } finally {
                  setUploading(false);
                }
              }} />
              {uploading && <small>Uploading...</small>}
              {form.ImagePath && (
                <img src={form.ImagePath} alt="preview" style={{ maxWidth: 120, display: 'block', marginTop: 8 }} />
              )}
            </div>

            <Input
              label="Dispatch Date"
              name="DispatchDate"
              type="date"
              value={form.DispatchDate}
              onChange={change}
            />

            <Input
              label="Invoice No"
              name="InvoiceNo"
              value={form.InvoiceNo}
              onChange={change}
            />

            <Input
              label="Dispatch Qty"
              name="DispatchQty"
              type="number"
              value={form.DispatchQty}
              onChange={change}
            />

            <Select
              label="Order Status"
              name="OrderStatus"
              value={form.OrderStatus}
              onChange={change}
            >

              <option value="Pending">
                Pending
              </option>

              <option value="Production">
                Production
              </option>

              <option value="Partially Dispatched">
                Partially Dispatched
              </option>

              <option value="Completed">
                Completed
              </option>

            </Select>

          </div>

          <div className="form-actions">

            <button className="primary-button">
              {editingId ? "Update Order" : "Save Order"}
            </button>

          </div>

        </form>

      </div>

      <TableCard title="Order List">

        <table>

          <thead>

            <tr>
              <th>ID</th>
              <th>Customer</th>
              <th>Box</th>
              <th>PO No</th>
              <th>Order Qty</th>
              <th>Quantity</th>
              <th>Price</th>
              <th>Dispatch Qty</th>
              <th>Balance</th>
              <th>Status</th>
              <th>Due</th>
              <th>Image</th>
              <th>Actions</th>
            </tr>

          </thead>

          <tbody>

            {rows.map(row => (

              <tr key={row.Id}>

                <td>{row.Id}</td>
                <td>{row.CustomerName}</td>
                <td>{row.BoxName}</td>
                <td>{row.PONo}</td>
                <td>{row.OrderQty}</td>
                <td>{row.Quantity}</td>
                <td>{row.Price}</td>
                <td>{row.DispatchQty}</td>
                <td>{row.BalanceQty}</td>
                <td>{row.OrderStatus}</td>
                <td>{(() => {
                  if (row.OrderStatus === 'Completed') return 'Completed';
                  if (!row.DueDate) return '';
                  const d = new Date(row.DueDate);
                  const today = new Date();
                  const diff = Math.ceil((d - new Date(today.getFullYear(), today.getMonth(), today.getDate())) / (1000*60*60*24));
                  if (diff > 0) return `${diff} days remaining`;
                  if (diff === 0) return 'Due today';
                  return `Overdue by ${-diff} days`;
                })()}</td>
                <td>{row.ImagePath ? <img src={row.ImagePath} style={{ maxWidth:80 }} /> : ''}</td>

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

export default OrderDetails;