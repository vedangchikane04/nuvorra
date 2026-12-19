import { useState, useRef, useEffect, useId } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export default function CustomSelect({
  id,
  value,
  onChange,
  onBlur,
  options,
  placeholder = 'Select an option',
  icon: Icon = null,
  variant = 'field', // 'pill' | 'field'
  ariaLabel,
  className = '',
}) {
  const generatedId = useId();
  const triggerId = id || generatedId;
  const listboxId = `${triggerId}-listbox`;

  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef(null);
  const listRef = useRef(null);

  const normalizedOptions = options.map((opt) =>
    typeof opt === 'string' ? { value: opt, label: opt } : opt
  );

  const selectedIndex = normalizedOptions.findIndex(
    (opt) => opt.value === value
  );
  const selectedOption = selectedIndex >= 0 ? normalizedOptions[selectedIndex] : null;

  useEffect(() => {
    if (!isOpen) return;
    setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : 0);

    const handlePointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        onBlur?.();
      }
    };
    const handleKeyGlobal = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyGlobal);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyGlobal);
    };
  }, [isOpen, selectedIndex, onBlur]);

  useEffect(() => {
    if (!isOpen || highlightedIndex < 0 || !listRef.current) return;
    const itemEl = listRef.current.children[highlightedIndex];
    if (itemEl && typeof itemEl.scrollIntoView === 'function') {
      itemEl.scrollIntoView({ block: 'nearest' });
    }
  }, [isOpen, highlightedIndex]);

  const handleSelect = (optValue) => {
    onChange(optValue);
    setIsOpen(false);
    onBlur?.();
  };

  const handleTriggerKeyDown = (e) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((i) => (i + 1) % normalizedOptions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((i) =>
        i <= 0 ? normalizedOptions.length - 1 : i - 1
      );
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const target = normalizedOptions[highlightedIndex];
      if (target) handleSelect(target.value);
    } else if (e.key === 'Tab') {
      setIsOpen(false);
      onBlur?.();
    }
  };

  const isPill = variant === 'pill';

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        id={triggerId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-label={ariaLabel}
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
        className={`w-full flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer ${
          isPill
            ? `px-4 py-2 text-xs sm:text-[13px] rounded-full bg-surface border ${
                isOpen ? 'border-charcoal' : 'border-stone hover:border-charcoal/40'
              }`
            : `px-3.5 py-2.5 text-sm rounded-xl border ${
                isOpen
                  ? 'bg-surface border-charcoal'
                  : 'bg-ivory/50 border-stone hover:border-charcoal/40'
              }`
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          {Icon && (
            <Icon className="w-3.5 h-3.5 text-muted shrink-0" aria-hidden="true" />
          )}
          <span
            className={`truncate ${
              selectedOption ? 'text-charcoal font-medium' : 'text-muted/85'
            }`}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-muted shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-charcoal' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <ul
          ref={listRef}
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel || placeholder}
          className={`absolute z-40 mt-2 w-full min-w-[200px] max-h-64 overflow-y-auto bg-surface border border-stone rounded-2xl p-1.5 shadow-panel animate-fade-up ${
            isPill ? 'right-0 sm:w-52' : 'left-0'
          }`}
        >
          {normalizedOptions.map((opt, idx) => {
            const isSelected = opt.value === value;
            const isHighlighted = idx === highlightedIndex;
            return (
              <li
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlightedIndex(idx)}
                onMouseDown={(e) => {
                  // Prevent blur before selection registers
                  e.preventDefault();
                }}
                onClick={() => handleSelect(opt.value)}
                className={`px-3 py-2 rounded-xl text-xs sm:text-[13px] flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-ivory text-charcoal font-medium'
                    : isHighlighted
                      ? 'bg-stone-light/80 text-charcoal'
                      : 'text-charcoal/85 hover:bg-ivory/70'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && (
                  <Check
                    className="w-3.5 h-3.5 text-bronze-dark shrink-0"
                    strokeWidth={2.4}
                    aria-hidden="true"
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
