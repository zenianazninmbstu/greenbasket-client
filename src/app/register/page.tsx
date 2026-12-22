import type { Metadata } from "next";
import RegisterForm from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Register",
  description: "Create your GreenBasket account and start shopping.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}