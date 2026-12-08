import SignIn from "@/components/full-width-pages/auth/sign-in";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ورود | باشگاه مشتریان",
  description: "ورود به پنل مدیریت باشگاه مشتریان",
};

export default function SignInPage() {
  return <SignIn />;
}
