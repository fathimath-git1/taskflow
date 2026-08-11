import type { Metadata } from "next";
import { SignupForm } from "@/app/signup/signup-form";

export const metadata: Metadata = {
  title: "Sign up — TaskFlow",
};

export default function SignupPage() {
  return <SignupForm />;
}
