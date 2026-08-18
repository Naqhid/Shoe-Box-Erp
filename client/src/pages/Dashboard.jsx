import {
  Package,
  Users,
  ClipboardList,
  Factory
} from "lucide-react";

function Dashboard() {
  return (
    <div>

      <div className="page-header">

        <div>
          <h1>Dashboard</h1>

          <p>
            Shoe Box Manufacturing ERP
          </p>
        </div>

      </div>

      <div className="dashboard-grid">

        <div className="stat-card">

          <div className="stat-icon">
            <Users size={25} />
          </div>

          <div>
            <div className="stat-label">
              Customers
            </div>

            <div className="stat-value">
              —
            </div>
          </div>

        </div>

        <div className="stat-card">

          <div className="stat-icon">
            <Package size={25} />
          </div>

          <div>
            <div className="stat-label">
              Boxes
            </div>

            <div className="stat-value">
              —
            </div>
          </div>

        </div>

        <div className="stat-card">

          <div className="stat-icon">
            <ClipboardList size={25} />
          </div>

          <div>
            <div className="stat-label">
              Orders
            </div>

            <div className="stat-value">
              —
            </div>
          </div>

        </div>

        <div className="stat-card">

          <div className="stat-icon">
            <Factory size={25} />
          </div>

          <div>
            <div className="stat-label">
              Production
            </div>

            <div className="stat-value">
              —
            </div>
          </div>

        </div>

      </div>

      <div className="welcome-card">

        <h2>
          Welcome to Shoe Box ERP
        </h2>

        <p>
          Manage customers, suppliers, box specifications,
          paper, materials, reels, orders and production stock
          from one system.
        </p>

      </div>

    </div>
  );
}

export default Dashboard;