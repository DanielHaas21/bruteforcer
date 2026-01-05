import * as React from "react";

export interface HashElementProps {
  hash: string;
  onRemove: () => void;
}

/**
 *  Hash element component to display a hash with a remove button.
 */
export const HashElement = React.forwardRef<
  HTMLDivElement,
  HashElementProps
>(({ hash, onRemove, ...props }, ref) => {
  return (
    <div
      {...props}
      ref={ref}
      className="flex items-center gap-2 bg-slate-100 text-slate-800 px-3 py-1 rounded-full text-sm"
    >
      <span className="font-mono">{hash}</span>
      <button
        title="Remove"
        onClick={onRemove}
        className="-mr-1 ml-1 p-1 rounded-full text-red-500 hover:bg-red-50"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden
        >
          <path
            d="M18 6L6 18"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6 6L18 18"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  );
});

HashElement.displayName = "HashElement";