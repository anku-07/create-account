"use client";

import { useProfile } from "@/hooks/auth/useProfile";
import React from "react";

const ProfileUI = () => {
  const { data } = useProfile();

  console.log("profile data", data)

  return (
    <div className="max-w-sm rounded-lg bg-white p-6 shadow-md">
      <h1 className="mb-4 text-xl font-semibold">Profile</h1>

      <div className="flex flex-col gap-2 text-sm">
        <p>
          <span className="font-medium">Name:</span> {data.user?.name}
        </p>
        <p>
          <span className="font-medium">Email:</span> {data.user?.email}
        </p>
      </div>
    </div>
  );
};

export default ProfileUI;
