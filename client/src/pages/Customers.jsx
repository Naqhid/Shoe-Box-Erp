import { useEffect, useState } from "react";
import { api } from "../api";

const emptyForm = {
  CustomerCode: "",
  CustomerName: "",
  Address: "",
  Phone: "",
  ContactPerson: "",
  IsActive: true
};

function Customers() {

  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadCustomers = async () => {

    try {

      setLoading(true);

      const data = await api.get("/api/customers");

      setCustomers(data);

    } catch (error) {

      alert(error.message);

    } finally {

      setLoading(false);

    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const handleChange = (e) => {

    const { name, value, type, checked } = e.target;

    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value
    });
  };

  const save = async (e) => {

    e.preventDefault();

    try {

      if (!form.CustomerName.trim()) {
        alert("Customer name is required");
        return;
      }

      if (editingId) {

        await api.put(
          `/api/customers/${editingId}`,
          form
        );

        alert("Customer updated");

      } else {

        await api.post(
          "/api/customers",
          form
        );

        alert("Customer saved");

      }

      setForm(emptyForm);
      setEditingId(null);

      loadCustomers();

    } catch (error) {

      alert(error.message);

    }
  };

  const edit = (customer) => {

    setEditingId(customer.Id);

    setForm({
      CustomerCode: customer.CustomerCode || "",
      CustomerName: customer.CustomerName || "",
      Address: customer.Address || "",
      Phone: customer.Phone || "",
      ContactPerson: customer.ContactPerson || "",
      IsActive: customer.IsActive
    });

  };

  const remove = async (id) => {

    if (!window.confirm("Delete this customer?")) {
      return;
    }

    try {

      await api.delete(`/api/customers/${id}`);

      loadCustomers();

    } catch (error) {

      alert(error.message);

    }
  };

  const cancel = () => {

    setForm(emptyForm);
    setEditingId(null);

  };

  return (
    <div>

      <PageHeader
        title="Customers / Brands"
        description="Manage shoe box customers and brands"
      />

      <div className="form-card">

        <form onSubmit={save}>

          <div className="form-grid">

            <Input
              label="Customer Code"
              name="CustomerCode"
              value={form.CustomerCode}
              onChange={handleChange}
            />

            <Input
              label="Customer Name"
              name="CustomerName"
              value={form.CustomerName}
              onChange={handleChange}
              required
            />

            <Input
              label="Phone"
              name="Phone"
              value={form.Phone}
              onChange={handleChange}
            />

            <Input
              label="Contact Person"
              name="ContactPerson"
              value={form.ContactPerson}
              onChange={handleChange}
            />

            <Input
              label="Address"
              name="Address"
              value={form.Address}
              onChange={handleChange}
              wide
            />

            <label className="checkbox">
              <input
                type="checkbox"
                name="IsActive"
                checked={form.IsActive}
                onChange={handleChange}
              />
              Active
            </label>

          </div>

          <div className="form-actions">

            <button className="primary-button">
              {editingId ? "Update Customer" : "Save Customer"}
            </button>

            {editingId && (
              <button
                type="button"
                className="secondary-button"
                onClick={cancel}
              >
                Cancel
              </button>
            )}

          </div>

        </form>

      </div>

      <TableCard
        title="Customer List"
        loading={loading}
      >

        <table>

          <thead>

            <tr>
              <th>ID</th>
              <th>Code</th>
              <th>Customer Name</th>
              <th>Phone</th>
              <th>Contact Person</th>
              <th>Active</th>
              <th>Actions</th>
            </tr>

          </thead>

          <tbody>

            {customers.map((customer) => (

              <tr key={customer.Id}>

                <td>{customer.Id}</td>

                <td>{customer.CustomerCode}</td>

                <td>{customer.CustomerName}</td>

                <td>{customer.Phone}</td>

                <td>{customer.ContactPerson}</td>

                <td>
                  {customer.IsActive ? "Yes" : "No"}
                </td>

                <td>

                  <button
                    className="small-button"
                    onClick={() => edit(customer)}
                  >
                    Edit
                  </button>

                  <button
                    className="small-button danger"
                    onClick={() => remove(customer.Id)}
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


/* =========================
   Reusable components
   ========================= */

export function PageHeader({
  title,
  description
}) {

  return (
    <div className="page-header">

      <div>
        <h1>{title}</h1>

        <p>{description}</p>
      </div>

    </div>
  );
}


export function Input({
  label,
  name,
  value,
  onChange,
  type = "text",
  required = false,
  wide = false
}) {

  return (
    <label className={wide ? "field wide" : "field"}>

      <span>
        {label}
      </span>

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
      />

    </label>
  );
}


export function Select({
  label,
  name,
  value,
  onChange,
  children,
  wide = false
}) {

  return (
    <label className={wide ? "field wide" : "field"}>

      <span>{label}</span>

      <select
        name={name}
        value={value}
        onChange={onChange}
      >
        {children}
      </select>

    </label>
  );
}

export function SearchableSelect({ label, name, value, onChange, options = [], getLabel = o => o.CustomerName || o.PaperName || o.MaterialName, wide = false }) {
  const [text, setText] = useState("");

  useEffect(() => {
    const item = options.find(o => String(o.Id) === String(value));
    setText(item ? getLabel(item) : "");
  }, [value, options]);

  const handleBlur = () => {
    const match = options.find(o => getLabel(o) === text);
    const v = match ? match.Id : "";
    onChange({ target: { name, value: v } });
  };

  return (
    <label className={wide ? "field wide" : "field"}>
      <span>{label}</span>
      <input
        list={`${name}-list`}
        name={`${name}_text`}
        value={text}
        onChange={e => setText(e.target.value)}
        onBlur={handleBlur}
      />
      <datalist id={`${name}-list`}>
        {options.map(o => (
          <option key={o.Id} value={getLabel(o)} />
        ))}
      </datalist>
    </label>
  );
}


export function TableCard({
  title,
  children,
  loading
}) {

  return (
    <div className="table-card">

      <div className="table-header">

        <h2>{title}</h2>

        {loading && (
          <span>Loading...</span>
        )}

      </div>

      <div className="table-wrapper">
        {children}
      </div>

    </div>
  );
}

export default Customers;