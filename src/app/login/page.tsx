import type { Metadata } from "next";
import { AuthCard } from "@/components/forms/AuthCard";

export const metadata: Metadata = {
  title: "Sign In",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return <AuthCard mode="login" />;
}
