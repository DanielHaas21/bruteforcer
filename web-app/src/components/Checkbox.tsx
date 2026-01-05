import * as React from "react";
import clsx from "clsx";
import { useId } from "react";

export interface CheckboxProps {
  label: string;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, checked, onChange }, ref) => {
    const [isChecked, setIsChecked] = React.useState<boolean>(checked ?? false);

    // Keep internal state in sync if parent changes the `checked` prop
    React.useEffect(() => {
      setIsChecked(checked ?? false);
    }, [checked]);

    // Stable id for input/label association
    const id =
      typeof useId === "function"
        ? useId()
        : React.useMemo(
            () => `checkbox-${Math.random().toString(36).slice(2, 9)}`,
            []
          );

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const next = e.target.checked;
      setIsChecked(next);
      onChange?.(next);
    };

    return (
      <label
        htmlFor={id}
        className="inline-flex items-center gap-2 cursor-pointer select-none group"
      >
        <input
          id={id}
          ref={ref}
          type="checkbox"
          checked={isChecked}
          onChange={handleChange}
          className="sr-only"
        />

        <span
          aria-hidden
          className={clsx(
            "inline-flex items-center justify-center w-5 h-5 rounded-sm border-2 transition-colors duration-150",
            isChecked
              ? "bg-blue-600 border-blue-600"
              : "bg-white border-gray-300",
            "group-focus-within:ring-4 group-focus-within:ring-blue-200/60 hover:border-blue-500"
          )}
        >
          {/* SVG is ai generated*/}
          {isChecked && (
            <svg
              width="12"
              height="10"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden
            >
              <polyline
                points="20 6 9 17 4 12"
                stroke="#fff"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </span>

        <span className="text-sm text-slate-900">{label}</span>
      </label>
    );
  }
);

Checkbox.displayName = "Checkbox";
