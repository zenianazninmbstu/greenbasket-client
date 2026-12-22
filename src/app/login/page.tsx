import type { Metadata } from "next";
import LoginForm from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Login",
  description: "Sign in to your GreenBasket account.",
};

export default function LoginPage() {
  return <LoginForm />;
}