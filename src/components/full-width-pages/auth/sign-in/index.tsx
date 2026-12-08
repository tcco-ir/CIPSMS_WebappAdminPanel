"use client";

import { ChevronLeftIcon } from "@/icons";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import SignInForm from "./form";

export default function SignIn() {
  const t = useTranslations("auth");

  return (
    <div className="flex w-full flex-1 flex-col lg:w-1/2">
      <div className="mx-auto mb-5 w-full max-w-md sm:pt-10">
        <Link
          href="/"
          className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
        >
          <ChevronLeftIcon className="me-1 size-5 rtl:rotate-180" />
          {t("backToDashboard")}
        </Link>
      </div>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
        <div>
          <div className="mb-5 sm:mb-8">
            <h1 className="mb-2 text-title-sm font-semibold text-gray-800 sm:text-title-md dark:text-white/90">
              {t("signInTitle")}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {t("signInSubtitle")}
            </p>
          </div>
          <SignInForm />
        </div>
      </div>
    </div>
  );
}
