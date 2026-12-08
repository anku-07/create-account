"use client";

import React from "react";
import Button from "../common-components/Button";
import { useRouter } from "next/navigation";

const DashboardUI = () => {
  const router = useRouter();

  return (
    <div>
      <Button onClick={() => router.push("/dashboard/create-account")}>Create Account</Button>
    </div>
  );
};

export default DashboardUI;
