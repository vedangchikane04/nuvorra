import { Link } from 'react-router-dom';
import { CATEGORIES } from '../data/products';

export default function Footer() {
  return (
    <footer className="border-t border-stone bg-ivory mt-auto">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-stone">
          {/* Brand column */}
          <div className="md:col-span-5 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span
                className="w-7 h-7 rounded-md bg-charcoal text-ivory flex items-center justify-center text-sm font-display font-semibold relative"
                aria-hidden="true"
              >
                N
                <span className="w-1.5 h-1.5 rounded-full bg-bronze absolute -top-0.5 -right-0.5" />
              </span>
              <span className="text-lg font-semibold tracking-[0.22em] text-charcoal">
                NUVORRA
              </span>
            </Link>
            <p className="font-display italic text-xl text-charcoal/90">
              “The Art of Everyday.”
            </p>
            <p className="text-sm leading-relaxed text-muted max-w-sm">
              Thoughtfully curated audio, everyday carry, desk tools, and home
              objects designed for calm modern living across India.
            </p>
          </div>

          {/* Shop links */}
          <div className="md:col-span-4 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-charcoal">
              Collections
            </h2>
            <ul className="space-y-2 text-sm text-muted">
              {CATEGORIES.filter((c) => c !== 'All').map((category) => (
                <li key={category}>
                  <Link
                    to={`/?category=${encodeURIComponent(category)}#catalogue`}
                    className="hover:text-charcoal transition-colors"
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick links */}
          <div className="md:col-span-3 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-charcoal">
              Shopping
            </h2>
            <ul className="space-y-2 text-sm text-muted">
              <li>
                <Link to="/" className="hover:text-charcoal transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/bag" className="hover:text-charcoal transition-colors">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link to="/coupons" className="hover:text-charcoal transition-colors">
                  Coupons &amp; Offers
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-charcoal transition-colors">
                  Checkout
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted">
          <p className="text-center sm:text-left">
            © {new Date().getFullYear()} NUVORRA. All rights reserved.
          </p>
          <p className="font-medium text-charcoal tracking-wide">
            Made with ❤️ by Vedang Chikane
          </p>
        </div>
      </div>
    </footer>
  );
}
