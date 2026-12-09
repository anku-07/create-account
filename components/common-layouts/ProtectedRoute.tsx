"use client";

import { useProfile } from "@/hooks/auth/useProfile";
import { SessionExpiredError } from "@/api/axios/with-session-refresh";
import Button from "../common-components/Button";
import { useRouter } from "next/navigation";
import React, { useEffect } from "react";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const router = useRouter();
  const { data, isPending, error, refetch, isFetching } = useProfile();

  const isUnauthenticated = error instanceof SessionExpiredError || (!isPending && !error && !data);

  useEffect(() => {
    if (isUnauthenticated) {
      router.replace("/login");
    }
  }, [isUnauthenticated, router]);

  if (isPending || isUnauthenticated) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-slate-50 text-slate-900">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-3 border-slate-200 border-t-slate-900" />
          <p className="text-sm font-medium text-slate-600">
            {isUnauthenticated
              ? "Redirecting to login..."
              : "Verifying your session..."}
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="m-auto space-y-3 p-6">
        <p role="alert">Couldn’t verify your session. Please try again.</p>
        <Button disabled={isFetching} onClick={() => refetch()}>Retry</Button>
      </div>
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;
