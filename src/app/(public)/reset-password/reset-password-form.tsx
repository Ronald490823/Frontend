"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, ArrowLeft, LinkIcon } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { RevealText } from "@/components/motion/reveal-text";
import { Button } from "@/components/ui/button";
import { PasswordField } from "@/components/ui/field";
import { useConfirmPasswordReset } from "@/features/auth/hooks";
import { applyServerErrors } from "@/hooks/use-form-errors";
import { toApiError } from "@/lib/api-errors";
import { resetPasswordSchema, type ResetPasswordValues } from "@/lib/validators";

// Matches the backend's accepted token length.
const isPlausibleToken = (t: string | null): t is string => !!t && t.length >= 32 && t.length <= 256;

export function ResetPasswordForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token");
  const confirmReset = useConfirmPasswordReset();
  const [formError, setFormError] = useState<string | null>(null);
  const [linkInvalid, setLinkInvalid] = useState(!isPlausibleToken(token));

  const form = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onTouched",
    defaultValues: { password: "", confirmPassword: "" },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    if (!isPlausibleToken(token)) return setLinkInvalid(true);
    setFormError(null);
    try {
      await confirmReset.mutateAsync({ token, password: values.password });
      toast.success("Password updated. Sign in with your new password.");
      router.replace("/login");
    } catch (error) {
      const apiError = toApiError(error);
      if (apiError.code === "INVALID_RESET_TOKEN") return setLinkInvalid(true);
      setFormError(applyServerErrors(error, form.setError, ["password", "confirmPassword"]));
    }
  });

  if (linkInvalid) {
    return (
      <div>
        <div className="grid size-12 place-items-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-rose-600/10">
          <LinkIcon className="size-6" aria-hidden />
        </div>
        <RevealText text="Link expired." className="mt-6 text-4xl font-semibold tracking-[-0.04em]" />
        <p className="mt-3 text-muted">
          This password reset link is invalid, has already been used, or has expired. Request a new one to continue.
        </p>
        <Button size="lg" className="mt-8 w-full" onClick={() => router.push("/forgot-password")}>
          Request a new link
        </Button>
        <p className="mt-8 text-center text-sm text-muted">
          <Link href="/login" className="inline-flex items-center gap-1.5 font-medium text-brand hover:underline">
            <ArrowLeft className="size-4" aria-hidden />
            Back to sign in
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div>
      <RevealText text="Set a new password." className="text-4xl font-semibold tracking-[-0.04em]" />
      <p className="mt-2 text-muted">At least 8 characters, with letters and numbers.</p>

      <AnimatePresence>
        {formError && (
          <motion.div
            role="alert"
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{ opacity: 1, height: "auto", marginTop: 24 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            className="overflow-hidden"
          >
            <div className="flex items-start gap-3 rounded-2xl bg-rose-50 p-4 text-sm text-rose-700 ring-1 ring-rose-600/10">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
              {formError}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
        <PasswordField
          label="New password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...form.register("password")}
        />
        <PasswordField
          label="Confirm new password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...form.register("confirmPassword")}
        />
        <Button
          type="submit"
          size="lg"
          className="w-full"
          loading={confirmReset.isPending}
          loadingLabel="Updating password…"
        >
          {confirmReset.isPending ? "Updating password…" : "Update password"}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-muted">
        <Link href="/login" className="inline-flex items-center gap-1.5 font-medium text-brand hover:underline">
          <ArrowLeft className="size-4" aria-hidden />
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
