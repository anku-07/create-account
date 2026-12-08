import React, { useId } from "react";

type CommonInputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
  helperText?: string;
  rightElement?: React.ReactNode;
};

const CommonInput = ({
  label,
  error,
  helperText,
  rightElement,
  className = "",
  id,
  ...props
}: CommonInputProps) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const feedbackId = `${inputId}-feedback`;
  const hasFeedback = Boolean(error || helperText);

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-slate-700"
        >
          {label}
        </label>
      )}

      <div className="relative">
        <input
          id={inputId}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={hasFeedback ? feedbackId : undefined}
          {...props}
          className={[
            "w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400",
            "transition-colors outline-none",
            "disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500",
            error
              ? "border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-500/15"
              : "border-slate-300 hover:border-slate-400 focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15",
            rightElement ? "pr-16" : "",
            className,
          ]
            .filter(Boolean)
            .join(" ")}
        />
        {rightElement && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3">
            {rightElement}
          </div>
        )}
      </div>

      {error ? (
        <p id={feedbackId} className="text-xs font-medium text-red-600">
          {error}
        </p>
      ) : helperText ? (
        <p id={feedbackId} className="text-xs text-slate-500">
          {helperText}
        </p>
      ) : null}
    </div>
  );
};

export default CommonInput;
