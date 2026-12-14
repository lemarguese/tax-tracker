import './AppShell.scss';

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Navigate, NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/auth.ts";
import type { Customer, CustomerInput } from "../../types/customer.ts";
import type { TaxCustomer, TaxFormPayload } from "../../types/tax.ts";
import { saveTaxCustomer } from "../../pages/TaxCustomerPage/api/tax.ts";
import CustomersPage from "../../pages/CustomerPage/CustomerPage.tsx";
import TaxCustomerPage from "../../pages/TaxCustomerPage/TaxCustomerPage.tsx";
import DetailPage from "../../pages/DetailPage/DetailPage.tsx";
import TaxDetailPage from "../../pages/TaxDetailPage/TaxDetailPage.tsx";
import CustomerForm from "../../pages/CustomerPage/CustomerForm/CustomerForm.tsx";
import TaxCustomerForm from "../../pages/TaxCustomerPage/TaxCustomerForm/TaxCustomerForm.tsx";

type ModalState = { kind: "tlc" | "tax"; id: string } | null;

function Icon ({ children }: { children: ReactNode }) {
  return (
    <svg className="sidebar__icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
         strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const ICONS = {
  dashboard: (
    <Icon>
      <rect x="3" y="3" width="7" height="7"/>
      <rect x="14" y="3" width="7" height="7"/>
      <rect x="14" y="14" width="7" height="7"/>
      <rect x="3" y="14" width="7" height="7"/>
    </Icon>
  ),
  tax: (
    <Icon>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <path d="M14 2v6h6M8 13h8M8 17h8"/>
    </Icon>
  ),
  tlc: (
    <Icon>
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
      <circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>
    </Icon>
  ),
};

export default function AppShell () {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  const [selectedTaxCustomer, setSelectedTaxCustomer] = useState<TaxCustomer | undefined>();
  const [selectedTLCCustomer] = useState<Customer | undefined>();

  const [modal, setModal] = useState<ModalState>(null);
  const [navOpen, setNavOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const notify = (message: string) => {
    window.clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  };

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  useEffect(() => {
    if (!navOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setNavOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navOpen]);

  // ---- TLC customers
  const saveTlc = (data: CustomerInput) => {
    if (!modal) return;
    if (modal.id) {
      notify("Customer updated");
    } else {
      navigate(`/customers/${data._id}`);
      notify("Customer added");
    }
    setModal(null);
  };

  // const removeTlc = () => {
  //   if (window.confirm(`Do you want to continue? This can't be undone.`)) {
  //     navigate("/customers");
  //     notify("Customer deleted");
  //   }
  // };

  // ---- Tax customers
  // Throws on failure: TaxCustomerForm catches it and shows the message inside the modal.
  const saveTax = async (payload: TaxFormPayload) => {
    if (!modal) return;
    const saved = await saveTaxCustomer(modal.id || null, payload);
    if (modal.id) {
      notify("Tax customer updated");
    } else {
      navigate(`/tax/${saved._id}`);
      notify("Tax customer added");
    }
    setModal(null);
  };

  const removeTax = () => {
    if (window.confirm(`Do you want to continue? This can't be undone.`)) {
      navigate("/tax");
      notify("Tax customer deleted");
    }
  };

  // ---- sidebar
  // NavLink adds aria-current="page" on the active link by itself
  const navLink = (to: string, label: string, icon: ReactNode, end = false) => (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) => `sidebar__link ${isActive ? "is-active" : ""}`}
      onClick={() => setNavOpen(false)}
    >
      {icon}
      <span className="sidebar__label">{label}</span>
    </NavLink>
  );

  const openAdd = (kind: "tlc" | "tax") => {
    setNavOpen(false);
    setModal({ kind, id: "" });
  };

  return (
    <div className="app">
      <header className="topbar">
        <button className="topbar__menu" aria-label="Open menu" aria-expanded={navOpen}
                onClick={() => setNavOpen(true)}>
          <span/><span/><span/>
        </button>
        <span className="topbar__brand">Return Desk</span>
      </header>

      {navOpen && <div className="scrim" onClick={() => setNavOpen(false)} aria-hidden="true"/>}

      <aside className={`sidebar ${navOpen ? "is-open" : ""}`} aria-label="Main navigation">
        <div className="sidebar__brand">
          <span className="sidebar__logo" aria-hidden="true">R</span>
          <div>
            <div className="sidebar__name">Return Desk</div>
            <div className="sidebar__tagline">Customer workspace</div>
          </div>
        </div>

        <nav className="sidebar__nav">
          <div className="sidebar__section">Overview</div>
          {navLink("/", "Dashboard", ICONS.dashboard, undefined)}

          <div className="sidebar__section">Customers</div>
          {navLink("/tax", "Tax customers", ICONS.tax)}
          {navLink("/customers", "TLC customers", ICONS.tlc)}
        </nav>

        <div className="sidebar__foot">
          <button className="sidebar__cta" onClick={() => openAdd("tax")}>+ New tax customer</button>
          <button className="sidebar__cta sidebar__cta--ghost" onClick={() => openAdd("tlc")}>
            + New TLC customer
          </button>

          {user && (
            <div className="sidebar__user">
              <span className="sidebar__avatar" aria-hidden="true">{user.email.charAt(0).toUpperCase()}</span>
              <span className="sidebar__email" title={user.email}>{user.name || user.email}</span>
              <button className="sidebar__signout" onClick={() => void signOut()}>Sign out</button>
            </div>
          )}
        </div>
      </aside>

      <main className="main">
        <div className="main__inner" key={pathname}>
          <Routes>
            {/*<Route*/}
            {/*  index*/}
            {/*  element={*/}
            {/*    <DashboardPage*/}
            {/*      customers={customers}*/}
            {/*      taxCustomers={taxCustomers}*/}
            {/*      onAddTlc={() => setModal({ kind: "tlc", id: "" })}*/}
            {/*      onAddTax={() => setModal({ kind: "tax", id: "" })}*/}
            {/*    />*/}
            {/*  }*/}
            {/*/>*/}

            <Route
              path="customers"
              element={<CustomersPage onAdd={() => setModal({ kind: "tlc", id: "" })}/>}
            />
            <Route
              path="customers/:id"
              element={
                <DetailPage customer={undefined} />
              }
            />

            <Route
              path="/tax"
              element={<TaxCustomerPage onAdd={() => setModal({ kind: "tax", id: "" })}/>}
            />

            <Route
              path="/tax/:id"
              element={
                <TaxDetailPage
                  onEdit={(customer) => {
                    setModal({ kind: "tax", id: customer._id });
                    setSelectedTaxCustomer(customer)
                  }}
                  onDelete={removeTax}
                />
              }
            />

            <Route path="*" element={<Navigate to="/" replace/>}/>
          </Routes>
        </div>
      </main>

      {modal?.kind === "tlc" && (
        <CustomerForm initial={selectedTLCCustomer!} onSave={saveTlc} onClose={() => setModal(null)}/>
      )}
      {modal?.kind === "tax" && (
        <TaxCustomerForm initial={selectedTaxCustomer!} onSave={saveTax} onClose={() => setModal(null)}/>
      )}

      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
