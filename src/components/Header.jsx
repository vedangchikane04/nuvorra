import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Search, ShoppingBag, Tag, Heart } from 'lucide-react';
import { CATEGORIES } from '../data/products';
import { useStore, useCartTotals } from '../store/useStore';

export default function Header() {
  const { totals } = useCartTotals();
  const wishlistCount = useStore((state) => state.wishlist.length);
  const setWishlistOpen = useStore((state) => state.setWishlistOpen);
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchParams = new URLSearchParams(location.search);
  const activeCategory =
    location.pathname === '/' ? searchParams.get('category') || 'All' : null;
  const urlSearch = searchParams.get('q') || '';
  const [searchDraft, setSearchDraft] = useState(urlSearch);
  const searchInputRef = useRef(null);

  useEffect(() => {
    setSearchDraft(urlSearch);
  }, [urlSearch]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  const handleCategoryClick = (category) => {
    const next = new URLSearchParams();
    if (category !== 'All') next.set('category', category);
    if (searchDraft.trim()) next.set('q', searchDraft.trim());
    const qs = next.toString();
    navigate(qs ? `/?${qs}#catalogue` : '/#catalogue');
    setMobileMenuOpen(false);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const next = new URLSearchParams();
    if (activeCategory && activeCategory !== 'All') {
      next.set('category', activeCategory);
    }
    if (searchDraft.trim()) {
      next.set('q', searchDraft.trim());
    }
    const qs = next.toString();
    navigate(qs ? `/?${qs}#catalogue` : '/#catalogue');
    setSearchOpen(false);
    setMobileMenuOpen(false);
  };

  const handleSearchChange = (value) => {
    setSearchDraft(value);
    if (location.pathname === '/') {
      const next = new URLSearchParams(location.search);
      if (value.trim()) next.set('q', value);
      else next.delete('q');
      const qs = next.toString();
      navigate(qs ? `/?${qs}` : '/', { replace: true });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-stone bg-ivory">
      {/* Slim editorial announcement bar */}
      <div className="bg-charcoal text-ivory text-[10px] sm:text-[11px] uppercase tracking-[0.12em] py-2 px-4 text-center">
        <span>Complimentary delivery above ₹999</span>
        <span className="mx-2.5 text-bronze" aria-hidden="true">·</span>
        <Link
          to="/coupons"
          className="underline decoration-bronze/75 underline-offset-4 hover:text-stone transition-colors"
        >
          Code WELCOME15 for 15% off
        </Link>
      </div>

      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Left: Mobile menu button + Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="lg:hidden -ml-2 p-2 rounded-lg text-charcoal hover:bg-stone-light transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link
              to="/"
              className="flex items-center gap-2.5 group focus-visible:outline-bronze"
              aria-label="NUVORRA home"
            >
              <span
                className="w-7 h-7 rounded-md bg-charcoal text-ivory flex items-center justify-center text-sm font-display font-semibold relative shrink-0"
                aria-hidden="true"
              >
                N
                <span className="w-1.5 h-1.5 rounded-full bg-bronze absolute -top-0.5 -right-0.5" />
              </span>
              <span className="text-[17px] sm:text-[19px] font-semibold tracking-[0.22em] text-charcoal">
                NUVORRA
              </span>
            </Link>
          </div>

          {/* Center: Desktop Category Navigation */}
          <nav
            aria-label="Product categories"
            className="hidden lg:flex items-center gap-5 xl:gap-7"
          >
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleCategoryClick(category)}
                  className={`relative py-1 text-[13px] tracking-wide whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? 'text-charcoal font-medium'
                      : 'text-muted hover:text-charcoal'
                  }`}
                >
                  {category === 'Lifestyle Accessories' ? 'Lifestyle' : category}
                  {isActive && (
                    <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-bronze rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Search + Offers + Bag */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Compact Desktop Search Form */}
            <form
              onSubmit={handleSearchSubmit}
              role="search"
              className="hidden md:flex items-center relative"
            >
              <label htmlFor="header-search" className="sr-only">
                Search products
              </label>
              <Search
                className="w-4 h-4 text-muted absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="header-search"
                type="search"
                value={searchDraft}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search essentials..."
                className="w-40 xl:w-52 pl-9 pr-3 py-1.5 text-sm bg-surface border border-stone rounded-full text-charcoal placeholder:text-muted/80 focus:border-charcoal focus:outline-none transition-all"
              />
            </form>

            {/* Mobile Search Toggle */}
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-expanded={searchOpen}
              aria-label="Toggle product search"
              className="md:hidden p-2 rounded-full text-charcoal hover:bg-stone-light transition-colors"
            >
              {searchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
            </button>

            <Link
              to="/coupons"
              aria-label="Offers and coupons"
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[13px] transition-colors ${
                location.pathname === '/coupons'
                  ? 'bg-charcoal text-ivory font-medium'
                  : 'text-charcoal hover:bg-stone-light'
              }`}
            >
              <Tag className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Offers</span>
            </Link>

            <button
              type="button"
              onClick={() => setWishlistOpen(true)}
              aria-label={`Wishlist, ${wishlistCount} saved item${wishlistCount === 1 ? '' : 's'}`}
              className="relative inline-flex items-center justify-center p-2 rounded-full text-charcoal hover:bg-stone-light transition-colors cursor-pointer"
            >
              <Heart
                className={`w-[18px] h-[18px] ${wishlistCount > 0 ? 'text-bronze fill-bronze' : ''}`}
                aria-hidden="true"
              />
              {wishlistCount > 0 && (
                <span
                  data-testid="wishlist-count-badge"
                  className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-charcoal text-ivory text-[10px] font-semibold flex items-center justify-center tabular-nums"
                >
                  {wishlistCount}
                </span>
              )}
            </button>

            <Link
              to="/bag"
              aria-label={`Shopping bag, ${totals.itemCount} item${totals.itemCount === 1 ? '' : 's'}`}
              className={`relative inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[13px] border transition-colors ${
                location.pathname === '/bag'
                  ? 'bg-charcoal text-ivory border-charcoal'
                  : 'bg-surface text-charcoal border-stone hover:border-charcoal/40'
              }`}
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline font-medium">Bag</span>
              <span
                data-testid="bag-count-badge"
                className={`min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-semibold flex items-center justify-center tabular-nums ${
                  location.pathname === '/bag'
                    ? 'bg-bronze text-ivory'
                    : totals.itemCount > 0
                      ? 'bg-charcoal text-ivory'
                      : 'bg-stone-light text-muted'
                }`}
              >
                {totals.itemCount}
              </span>
            </Link>
          </div>
        </div>

        {/* Mobile expandable search */}
        {searchOpen && (
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className="md:hidden pb-3 pt-1"
          >
            <label htmlFor="mobile-header-search" className="sr-only">
              Search products
            </label>
            <div className="relative flex items-center">
              <Search
                className="w-4 h-4 text-muted absolute left-3.5 pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                id="mobile-header-search"
                type="search"
                value={searchDraft}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search headphones, totes, lamps..."
                className="w-full pl-10 pr-20 py-2.5 text-sm bg-surface border border-stone rounded-full text-charcoal placeholder:text-muted/80 focus:border-charcoal focus:outline-none"
              />
              <button
                type="submit"
                className="absolute right-1.5 px-3.5 py-1.5 rounded-full bg-charcoal text-ivory text-xs font-medium"
              >
                Search
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="lg:hidden border-t border-stone bg-surface shadow-panel"
        >
          <div className="w-full px-4 py-4 space-y-1">
            <p className="px-3 pb-1 text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
              Shop Categories
            </p>
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleCategoryClick(category)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm flex items-center justify-between transition-colors ${
                    isActive
                      ? 'bg-ivory text-charcoal font-medium'
                      : 'text-charcoal/85 hover:bg-ivory/70'
                  }`}
                >
                  <span>{category}</span>
                  {isActive && <span className="w-1.5 h-1.5 rounded-full bg-bronze" />}
                </button>
              );
            })}

            <div className="pt-3 mt-3 border-t border-stone space-y-1">
              <p className="px-3 pb-1 text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
                Store
              </p>
              <Link
                to="/coupons"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-charcoal hover:bg-ivory"
              >
                <Tag className="w-4 h-4 text-bronze" aria-hidden="true" />
                <span>Coupons &amp; Offers</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setWishlistOpen(true);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm text-charcoal hover:bg-ivory cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Heart
                    className={`w-4 h-4 ${wishlistCount > 0 ? 'text-bronze fill-bronze' : 'text-charcoal'}`}
                    aria-hidden="true"
                  />
                  Saved Wishlist
                </span>
                <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-stone-light text-charcoal tabular-nums">
                  {wishlistCount}
                </span>
              </button>
              <Link
                to="/bag"
                className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm text-charcoal hover:bg-ivory"
              >
                <span className="flex items-center gap-2.5">
                  <ShoppingBag className="w-4 h-4 text-charcoal" aria-hidden="true" />
                  Shopping Bag
                </span>
                <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-stone-light text-charcoal tabular-nums">
                  {totals.itemCount}
                </span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
