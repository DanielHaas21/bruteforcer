import * as React from "react";
import clsx from "clsx";

export interface ButtonProps {
  onClick?: () => void;
  disabled?: boolean;
  children: React.ReactNode;
  className?: string;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ onClick, disabled, children, className }, ref) => {
    return (
      <button
        onClick={onClick}
        ref={ref}
        disabled={disabled}
        className={clsx(
          "px-4 py-2 rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300",
          className
        )}
      >
        {children}
      </button>
    );
  }
);
