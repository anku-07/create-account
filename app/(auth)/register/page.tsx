"use client";
import CommonInput from "@/components/common-components/CommonInput";
import AuthWrapper from "@/components/common-layouts/AuthWrapper";
import { useRegister } from "@/hooks/auth/useRegister";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import toast from "react-hot-toast";

const Register = () => {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const { mutate, isPending } = useRegister();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    mutate(
      { name, email, password },
      {
        onSuccess: () => {
          toast.success("Registration successful!");

          setName("");
          setEmail("");
          setPassword("");

          router.push("/dashboard");
        },

        onError: (error) => {
          toast.error(error.message || "Registration failed!");
        },
      },
    );
  };

  return (
    <AuthWrapper
      badge="Secure Banking"
      title="Create your account"
      subtitle="Open your personal banking account in minutes"
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-blue-700 hover:text-blue-800 hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <CommonInput
          label="Full Name"
          type="text"
          name="name"
          autoComplete="name"
          required
          minLength={2}
          maxLength={100}
          placeholder="John Doe"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <CommonInput
          label="Email Address"
          type="email"
          name="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <CommonInput
          label="Password"
          type={showPassword ? "text" : "password"}
          name="password"
          autoComplete="new-password"
          placeholder="Create a strong password"
          helperText="Use at least 6 characters"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="text-xs font-medium text-slate-500 hover:text-slate-700 cursor-pointer"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          }
        />

        <button
          type="submit"
          disabled={isPending}
          className="mt-2 w-full cursor-pointer rounded-lg bg-slate-900 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? "Creating account..." : "Create Account"}
        </button>
      </form>
    </AuthWrapper>
  );
};

export default Register;
