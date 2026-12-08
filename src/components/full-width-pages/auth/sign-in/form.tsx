"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/auth-context";
import { useRouter } from "@/i18n/navigation";
import { ApiError } from "@/lib/api/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

interface SignInFormValues {
  userName: string;
  password: string;
}

export default function SignInForm() {
  const t = useTranslations("auth");
  const router = useRouter();
  const { login } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const schema = useMemo(
    () =>
      z.object({
        userName: z.string().trim().min(1, t("userNameRequired")),
        password: z.string().min(1, t("passwordRequired")),
      }),
    [t],
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      userName: "",
      password: "",
    },
  });

  async function onSubmit(values: SignInFormValues) {
    setServerError(null);
    try {
      await login(values);
      router.push("/");
    } catch (error) {
      if (error instanceof ApiError) {
        setServerError(error.message || t("invalidCredentials"));
      } else {
        setServerError(t("invalidCredentials"));
      }
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      {serverError ? (
        <Alert variant="destructive">
          <AlertDescription>{serverError}</AlertDescription>
        </Alert>
      ) : null}

      <FieldGroup>
        <Field data-invalid={Boolean(errors.userName)}>
          <FieldLabel>{t("userName")}</FieldLabel>
          <Input
            type="text"
            autoComplete="username"
            placeholder={t("userNamePlaceholder")}
            aria-invalid={Boolean(errors.userName)}
            {...register("userName")}
          />
          {errors.userName ? (
            <FieldError>{errors.userName.message}</FieldError>
          ) : null}
        </Field>

        <Field data-invalid={Boolean(errors.password)}>
          <FieldLabel>{t("password")}</FieldLabel>
          <Input
            type="password"
            autoComplete="current-password"
            placeholder={t("passwordPlaceholder")}
            aria-invalid={Boolean(errors.password)}
            {...register("password")}
          />
          {errors.password ? (
            <FieldError>{errors.password.message}</FieldError>
          ) : null}
        </Field>
      </FieldGroup>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? t("signingIn") : t("submit")}
      </Button>
    </form>
  );
}
