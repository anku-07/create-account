import React from "react";

type AuthWrapperProps = {
  title?: string;
  subtitle?: string;
  badge?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
};

const AuthWrapper = ({
  title,
  subtitle,
  badge,
  footer,
  children,
}: AuthWrapperProps) => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100 px-4 py-12 text-slate-900">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-8 shadow-xl shadow-slate-200/50">
          {(badge || title || subtitle) && (
            <div className="mb-6 text-center">
              {badge && (
                <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                    aria-hidden="true"
                  />
                  {badge}
                </span>
              )}
              {title && (
                <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>
              )}
            </div>
          )}

          {children}
        </div>

        {footer && (
          <div className="mt-6 text-center text-sm text-slate-600">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthWrapper;
