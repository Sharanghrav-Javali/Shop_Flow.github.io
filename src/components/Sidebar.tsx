import { NavLink } from 'react-router-dom';

const links = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/products', label: 'Products' },
  { to: '/inventory', label: 'Inventory' },
  { to: '/customers', label: 'Customers' },
  { to: '/billing', label: 'New Bill' },
  { to: '/sales', label: 'Sales' },
];

export default function Sidebar() {
  return (
    <aside className="sidebar no-print">
      <div className="brand">
        <span className="brand-mark">SF</span>
        <div>
          <div className="brand-name">ShopFlow</div>
          <div className="brand-sub">Inventory &amp; Billing</div>
        </div>
      </div>
      <nav className="nav">
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => (isActive ? 'active' : '')}>
            {l.label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">OOP Project &middot; Live Demo</div>
    </aside>
  );
}
