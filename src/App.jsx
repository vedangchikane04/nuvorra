import { useEffect } from 'react';
import { Routes, Route, useLocation, Link } from 'react-router-dom';
import { Check, AlertCircle, Info, X } from 'lucide-react';
import Header from './components/Header';
import Footer from './components/Footer';
import WishlistDrawer from './components/WishlistDrawer';
import Home from './pages/Home';
import Bag from './pages/Bag';
import Coupons from './pages/Coupons';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import { useStore } from './store/useStore';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace('#', ''));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);
  return null;
}

function ToastBanner() {
  const toast = useStore((state) => state.toast);
  const clearToast = useStore((state) => state.clearToast);

  useEffect(() => {
    if (!toast) return;
    const duration = toast.action ? 5200 : 3400;
    const timer = window.setTimeout(clearToast, duration);
    return () => window.clearTimeout(timer);
  }, [toast, clearToast]);

  if (!toast) return null;

  const Icon =
    toast.tone === 'error'
      ? AlertCircle
      : toast.tone === 'info'
        ? Info
        : Check;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md animate-toast-in"
    >
      <div className="bg-charcoal text-ivory border border-charcoal-soft rounded-full pl-4 pr-3 py-2.5 shadow-panel flex items-center justify-between gap-3 text-xs sm:text-[13px]">
        <span className="flex items-center gap-2 min-w-0">
          <Icon
            className={`w-4 h-4 shrink-0 ${
              toast.tone === 'error' ? 'text-[#E89B8F]' : 'text-bronze'
            }`}
          />
          <span className="truncate">{toast.message}</span>
        </span>
        <div className="flex items-center gap-2 shrink-0">
          {toast.action ? (
            <button
              type="button"
              onClick={() => {
                toast.action.onClick?.();
              }}
              className="px-2.5 py-1 rounded-full bg-bronze/20 text-bronze hover:bg-bronze hover:text-charcoal text-xs font-semibold transition-colors cursor-pointer"
            >
              {toast.action.label}
            </button>
          ) : (
            toast.tone === 'success' && (
              <Link
                to="/bag"
                onClick={clearToast}
                className="text-bronze hover:text-ivory underline underline-offset-4 text-xs font-medium"
              >
                View bag
              </Link>
            )
          )}
          <button
            type="button"
            onClick={clearToast}
            aria-label="Dismiss notification"
            className="p-1 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-4">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">
        404
      </p>
      <h1 className="font-display text-4xl font-medium text-charcoal">
        Page not found
      </h1>
      <p className="text-sm text-muted">
        The page you’re looking for doesn’t exist. Return to NUVORRA to keep exploring.
      </p>
      <Link
        to="/"
        className="inline-flex mt-2 px-6 py-3 rounded-full bg-charcoal text-ivory text-sm font-medium hover:bg-charcoal-soft transition-colors"
      >
        Back to store
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-ivory text-charcoal">
      <ScrollToTop />
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/bag" element={<Bag />} />
          <Route path="/coupons" element={<Coupons />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order-success" element={<OrderSuccess />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <WishlistDrawer />
      <ToastBanner />
    </div>
  );
}
