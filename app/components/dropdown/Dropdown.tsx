"use client";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { arabicIncludes } from "@/lib/utils/arabic";
import { st } from "@/app/_lib/static-text";
import "./dropdown.css";

export type DropdownOption = Record<string, any>;

export interface DropdownProps {
  options: DropdownOption[];
  placeholder?: string;
  size?: "md" | "lg";
  variant?: "default" | "lighter" | "darker";
  error?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  multiSelect?: boolean;
  optionLabel?: string;
  trackBy?: string;
  value?: string | string[];
  onChange?: (value: string | string[]) => void;
  getSelectedOptions?: (event: DropdownOption | { selectedList: DropdownOption[]; selectedOption: DropdownOption; selectedIndex: number }) => void;
  extraClass?: string;
  label?: string;
  id?: string;
  /** Shows a filter box above the options — worth it for long lists
   *  (languages, countries, time zones) and noise on short ones. */
  searchable?: boolean;
  searchPlaceholder?: string;
  noResultsText?: string;
}

export default function Dropdown({
  options = [],
  placeholder,
  size = "lg",
  variant = "default",
  error = false,
  disabled = false,
  readonly = false,
  multiSelect = false,
  optionLabel = "name",
  trackBy = "value",
  value,
  onChange,
  getSelectedOptions,
  extraClass,
  label,
  id: externalId,
  searchable = false,
  searchPlaceholder,
  noResultsText,
}: DropdownProps) {
  const internalId = useId();
  const id = externalId ?? internalId;
  const listId = `${id}-list`;
  const labelId = `${id}-label`;

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const [selected, setSelected] = useState<Record<string, boolean>>(() => {
    if (!value) return {};
    const vals = Array.isArray(value) ? value : [value];
    return Object.fromEntries(vals.map((v) => [v, true]));
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Matching is Arabic-aware: normalizes alef/ta-marbuta/alef-maksura variants
  // and strips diacritics, so "الاردن" finds "الأردن" and "مصر" isn't missed
  // because of tashkeel. Falls through to plain substring matching for English.
  const visibleOptions = useMemo(() => {
    if (!searchable || !query.trim()) return options;
    return options.filter((o) =>
      arabicIncludes(String(o[optionLabel] ?? ""), query)
    );
  }, [options, query, searchable, optionLabel]);

  // Drop refs for options that no longer exist, otherwise keyboard navigation
  // can focus a button that has been filtered out of the DOM.
  optionRefs.current.length = visibleOptions.length;

  // Sync controlled value
  useEffect(() => {
    if (value === undefined) return;
    const vals = Array.isArray(value) ? value : [value];
    setSelected(Object.fromEntries(vals.map((v) => [v, true])));
  }, [value]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        close();
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  // Close on Escape anywhere
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        btnRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open]);

  // Each opening starts from the full list rather than resuming the previous
  // filter, and the caret lands in the search box ready to type.
  useEffect(() => {
    if (!open) return;
    if (!searchable) return;
    const frame = requestAnimationFrame(() => searchRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open, searchable]);

  const close = () => {
    setOpen(false);
    setActiveIndex(-1);
    setQuery("");
  };

  const toggle = () => {
    if (disabled || readonly) return;
    setOpen((prev) => {
      if (prev) setQuery("");
      return !prev;
    });
    setActiveIndex(-1);
  };

  const focusOption = (index: number) => {
    setActiveIndex(index);
    requestAnimationFrame(() => optionRefs.current[index]?.focus());
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (visibleOptions.length > 0) focusOption(0);
    } else if (e.key === "Enter") {
      // Enter on a single remaining match is the fastest path to a selection.
      e.preventDefault();
      if (visibleOptions.length > 0) {
        selectOption(visibleOptions[0], options.indexOf(visibleOptions[0]));
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
      btnRef.current?.focus();
    }
  };

  const selectOption = useCallback(
    (option: DropdownOption, index: number) => {
      if (multiSelect) {
        setSelected((prev) => {
          const next = { ...prev, [option[trackBy] as string]: !prev[option[trackBy] as string] };
          const selectedVals = options.filter((o) => next[o[trackBy] as string]).map((o) => o[trackBy] as string);
          // Schedule callbacks after render via setTimeout to avoid setState-during-render
          setTimeout(() => {
            onChange?.(selectedVals);
            getSelectedOptions?.({
              selectedList: options.filter((o) => next[o[trackBy] as string]),
              selectedOption: option,
              selectedIndex: index,
            });
          }, 0);
          return next;
        });
      } else {
        setSelected({ [option[trackBy] as string]: true });
        onChange?.(option[trackBy] as string);
        getSelectedOptions?.(option);
        close();
        btnRef.current?.focus();
      }
    },
    [multiSelect, onChange, getSelectedOptions, options, trackBy]
  );

  const handleBtnKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) setOpen(true);
      // With a search box the arrow keys hand off to it, so typing can start
      // immediately; the effect above moves focus there.
      if (searchable) return;
      const next = e.key === "ArrowDown" ? 0 : visibleOptions.length - 1;
      setActiveIndex(next);
      requestAnimationFrame(() => optionRefs.current[next]?.focus());
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggle();
    }
  };

  const handleOptionKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = Math.min(index + 1, visibleOptions.length - 1);
      setActiveIndex(next);
      optionRefs.current[next]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (index === 0) {
        setActiveIndex(-1);
        // Going up past the first option returns to the search box when there
        // is one, so the user can refine without reaching for the mouse.
        if (searchable) searchRef.current?.focus();
        else btnRef.current?.focus();
      } else {
        const next = index - 1;
        setActiveIndex(next);
        optionRefs.current[next]?.focus();
      }
    } else if (e.key === "Tab") {
      close();
    } else if (e.key === "Home") {
      e.preventDefault();
      setActiveIndex(0);
      optionRefs.current[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      const last = visibleOptions.length - 1;
      setActiveIndex(last);
      optionRefs.current[last]?.focus();
    }
  };

  const selectedLabels = options
    .filter((o) => selected[o[trackBy]])
    .map((o) => o[optionLabel])
    .join("، ");

  const hasValue = selectedLabels.length > 0;

  const classNames = [
    "dropdown",
    `dropdown--${size}`,
    variant !== "default" ? `dropdown--${variant}` : "",
    error ? "dropdown--error" : "",
    disabled ? "dropdown--disabled" : "",
    readonly ? "dropdown--readonly" : "",
    multiSelect ? "dropdown--multi-select" : "",
    extraClass ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  // Shared by both layouts: standalone popup when there is no search,
  // or the scroll region inside the panel when there is.
  const optionsList = (
      <ul
        id={listId}
        role="listbox"
        aria-multiselectable={multiSelect}
        aria-label={placeholder ?? label}
        className={
          searchable
            ? "dropdown__list dropdown__list--embedded"
            : `dropdown__list${open ? " dropdown__list--open" : ""}`
        }
      >
        {visibleOptions.map((option, index) => {
          const val = option[trackBy];
          const isSelected = Boolean(selected[val]);
          const isActive = activeIndex === index;

          return (
            <li key={val ?? index} role="presentation">
              <button
                ref={(el) => { optionRefs.current[index] = el; }}
                type="button"
                role="option"
                aria-selected={isSelected}
                data-value={val}
                className={`dropdown__option${isActive ? " dropdown__option--active" : ""}`}
                tabIndex={open ? 0 : -1}
                // Callbacks report the position in the caller's own options
                // array, which stays stable while the search filters the view.
                onClick={() => selectOption(option, options.indexOf(option))}
                onKeyDown={(e) => handleOptionKeyDown(e, index)}
              >
                {multiSelect && (
                  <span className="dropdown__option-checkbox" aria-hidden="true">
                    {isSelected && (
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        focusable="false"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </span>
                )}

                <span className="dropdown__option-label">{option[optionLabel] ?? ""}</span>

                {!multiSelect && (
                  <span className="dropdown__option-check" aria-hidden="true">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      focusable="false"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
  );

  return (
    <div ref={containerRef} className={classNames}>
      {label && (
        <label id={labelId} className="input-label" htmlFor={id}>
          {label}
        </label>
      )}

      <button
        id={id}
        ref={btnRef}
        type="button"
        className="dropdown__btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={label ? `${labelId} ${id}` : undefined}
        aria-disabled={disabled || readonly}
        disabled={disabled}
        onClick={toggle}
        onKeyDown={handleBtnKeyDown}
      >
        <span
          className={`dropdown__label${hasValue ? " dropdown__label--has-value" : ""}`}
          aria-live="polite"
          aria-atomic="true"
        >
          {selectedLabels}
        </span>

        {!hasValue && (
          <span className="dropdown__label-placeholder" aria-hidden="true">
            {placeholder}
          </span>
        )}

        <span className="dropdown__chevron" aria-hidden="true">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </span>
      </button>

      {searchable && (
        <div
          className={`dropdown__panel${open ? " dropdown__panel--open" : ""}`}
        >
          <div className="dropdown__search">
            <input
              ref={searchRef}
              type="text"
              className="dropdown__search-input"
              value={query}
              placeholder={searchPlaceholder ?? st("dropdown", "searchPlaceholder")}
              aria-label={searchPlaceholder ?? st("dropdown", "searchPlaceholder")}
              aria-controls={listId}
              autoComplete="off"
              tabIndex={open ? 0 : -1}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(-1);
              }}
              onKeyDown={handleSearchKeyDown}
            />
          </div>

          {visibleOptions.length === 0 && (
            <p className="dropdown__no-results" role="status">
              {noResultsText ?? st("dropdown", "noResults")}
            </p>
          )}

          {optionsList}
        </div>
      )}

      {!searchable && optionsList}
    </div>
  );
}
