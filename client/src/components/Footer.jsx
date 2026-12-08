import { Link } from 'react-router-dom';
import { Factory, Mail, MapPin, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-loom-stone bg-loom-navy text-loom-sand">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          {/* Brand Summary */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <Factory className="h-6 w-6 text-loom-gold" />
              <span className="font-serif text-2xl font-bold text-white">MN Looms</span>
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
              Precision powerloom textile manufacturing delivering consistent GSM, uniform thread
              density, and dependable mill-direct supply for garment makers, wholesalers, and
              apparel brands.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-loom-gold">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li>
                <Link to="/shop" className="transition hover:text-white">
                  All Woven Fabrics
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition hover:text-white">
                  Our Powerloom Mill
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition hover:text-white">
                  Bulk Order Enquiry
                </Link>
              </li>
              <li>
                <Link to="/cart" className="transition hover:text-white">
                  Shopping Cart
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Admin */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-loom-gold">
              Mill Desk
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-loom-copper" />
                <span>+91 9743380815</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-loom-copper" />
                <span>vinaymanmi.ai@gmail.com</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-loom-copper" />
                <span>Textile Industrial RBK</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} MN Looms Powerloom Textiles. All rights reserved.</p>
          <Link to="/admin/login" className="transition hover:text-loom-gold">
            Admin Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}
