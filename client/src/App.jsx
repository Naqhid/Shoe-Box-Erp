import { useState } from "react";

import {
  LayoutDashboard,
  Users,
  Truck,
  Box,
  FileBox,
  Package,
  CircleDot,
  ClipboardList,
  Leaf,
  Layers,
  Sheet,
  Menu,
  X
} from "lucide-react";

import Dashboard from "./pages/Dashboard";
import Customers from "./pages/Customers";
import Suppliers from "./pages/Suppliers";
import BoxMaster from "./pages/BoxMaster";
import PaperMaster from "./pages/PaperMaster";
import MaterialMaster from "./pages/MaterialMaster";
import ReelMaster from "./pages/ReelMaster";
import OrderDetails from "./pages/OrderDetails";
import FSCMaterial from "./pages/FSCMaterial";
import NonFSCMaterial from "./pages/NonFSCMaterial";
import SheetStock from "./pages/SheetStock";

const menu = [
  {
    title: "Dashboard",
    key: "dashboard",
    icon: LayoutDashboard
  },

  {
    title: "Masters",
    items: [
      {
        title: "Customers / Brands",
        key: "customers",
        icon: Users
      },
      {
        title: "Suppliers",
        key: "suppliers",
        icon: Truck
      },
      {
        title: "Box Master",
        key: "boxes",
        icon: Box
      },
      {
        title: "Paper Master",
        key: "papers",
        icon: FileBox
      },
      {
        title: "Material Master",
        key: "materials",
        icon: Package
      },
      {
        title: "Reel Master",
        key: "reels",
        icon: CircleDot
      }
    ]
  },

  {
    title: "Production",
    items: [
      {
        title: "Order Details",
        key: "orders",
        icon: ClipboardList
      },
      {
        title: "FSC Material",
        key: "fsc",
        icon: Leaf
      },
      {
        title: "Non-FSC Material",
        key: "nonfsc",
        icon: Layers
      },
      {
        title: "Sheet Stock",
        key: "sheetstock",
        icon: Sheet
      }
    ]
  }
];

function App() {
  const [page, setPage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const renderPage = () => {
    switch (page) {
      case "customers":
        return <Customers />;

      case "suppliers":
        return <Suppliers />;

      case "boxes":
        return <BoxMaster />;

      case "papers":
        return <PaperMaster />;

      case "materials":
        return <MaterialMaster />;

      case "reels":
        return <ReelMaster />;

      case "orders":
        return <OrderDetails />;

      case "fsc":
        return <FSCMaterial />;

      case "nonfsc":
        return <NonFSCMaterial />;

      case "sheetstock":
        return <SheetStock />;

      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="app">

      <aside className={`sidebar ${sidebarOpen ? "" : "collapsed"}`}>

        <div className="brand">

          <div className="brand-logo">
            SB
          </div>

          {sidebarOpen && (
            <div>
              <div className="brand-title">
                SHOEBOX
              </div>

              <div className="brand-subtitle">
                MANUFACTURING ERP
              </div>
            </div>
          )}

        </div>

        <nav className="navigation">

          {menu.map((section, index) => {

            if (section.key) {

              const Icon = section.icon;

              return (
                <button
                  key={section.key}
                  className={`nav-item ${
                    page === section.key ? "active" : ""
                  }`}
                  onClick={() => setPage(section.key)}
                >
                  <Icon size={19} />

                  {sidebarOpen && (
                    <span>{section.title}</span>
                  )}
                </button>
              );
            }

            return (
              <div
                className="nav-section"
                key={index}
              >

                {sidebarOpen && (
                  <div className="nav-section-title">
                    {section.title}
                  </div>
                )}

                {section.items.map((item) => {

                  const Icon = item.icon;

                  return (
                    <button
                      key={item.key}
                      className={`nav-item ${
                        page === item.key ? "active" : ""
                      }`}
                      onClick={() => setPage(item.key)}
                    >
                      <Icon size={19} />

                      {sidebarOpen && (
                        <span>{item.title}</span>
                      )}
                    </button>
                  );
                })}

              </div>
            );
          })}

        </nav>

        {sidebarOpen && (
          <div className="sidebar-footer">
            <div className="status-dot"></div>
            SQL Server Connected
          </div>
        )}

      </aside>

      <main className="main">

        <header className="topbar">

          <button
            className="icon-button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? (
              <X size={21} />
            ) : (
              <Menu size={21} />
            )}
          </button>

          <div className="topbar-title">
            Shoe Box Manufacturing ERP
          </div>

          <div className="topbar-right">
            <span className="online">
              ● Online
            </span>
          </div>

        </header>

        <section className="content">
          {renderPage()}
        </section>

      </main>

    </div>
  );
}

export default App;