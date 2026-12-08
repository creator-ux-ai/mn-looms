import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { cartCount } = useCart();

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-loom-copper font-semibold' : 'text-slate-700 hover:text-loom-navy'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-loom-stone bg-loom-ivory/95 backdrop-blur">
      {/* Subtle top strip */}
      <div className="bg-loom-navy px-4 py-1.5 text-center text-xs tracking-wide text-loom-sand">
        Direct Powerloom Textile Manufacturing • Wholesale & Retail Yardage • Pan-India Dispatch
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-loom-navy text-loom-gold shadow-sm">
            <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none">
              <path d="M5 9H27M5 16H27M5 23H27" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M10 5V27M22 5V27" stroke="#B85D3B" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <span className="font-serif text-2xl font-bold tracking-tight text-loom-navy">
              MN Looms
            </span>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-loom-copper">
              Powerloom Textiles
            </p>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-8 md:flex">
          <NavLink to="/" className={navLinkClass} end>
            Home
          </NavLink>
          <NavLink to="/shop" className={navLinkClass}>
            Shop Fabrics
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            Our Mill
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Enquiry & Contact
          </NavLink>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <Link
            to="/cart"
            className="relative inline-flex items-center gap-2 rounded-full border border-loom-stone bg-white px-4 py-2 text-sm font-semibold text-loom-navy shadow-sm transition hover:border-loom-navy"
          >
            <ShoppingBag className="h-4 w-4 text-loom-copper" />
            <span>Cart</span>
            {cartCount > 0 && (
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-loom-copper px-1.5 text-xs font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-lg border border-loom-stone bg-white p-2 text-loom-navy md:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-loom-stone bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <NavLink to="/" className={navLinkClass} onClick={() => setMobileOpen(false)} end>
              Home
            </NavLink>
            <NavLink to="/shop" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              Shop Fabrics
            </NavLink>
            <NavLink to="/about" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              Our Mill
            </NavLink>
            <NavLink to="/contact" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              Enquiry & Contact
            </NavLink>
          </div>
        </div>
      )}
    </header>
  );
}
