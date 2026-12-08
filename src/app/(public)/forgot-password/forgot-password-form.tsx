"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, ArrowLeft, MailCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { RevealText } from "@/components/motion/reveal-text";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { useRequestPasswordReset } from "@/features/auth/hooks";
import { applyServerErrors } from "@/hooks/use-form-errors";
import { forgotPasswordSchema, type ForgotPasswordValues } from "@/lib/validators";

export function ForgotPasswordForm() {
  const requestReset = useRequestPasswordReset();
  const [formError, setFormError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const form = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    try {
      await requestReset.mutateAsync(values);
      setSentTo(values.email);
    } catch (error) {
      setFormError(applyServerErrors(error, form.setError, ["email"]));
    }
  });

  if (sentTo) {
    return (
      <div>
        <div className="grid size-12 place-items-center rounded-2xl bg-brand/10 text-brand">
          <MailCheck className="size-6" aria-hidden />
        </div>
        <RevealText text="Check your email." className="mt-6 text-4xl font-semibold tracking-[-0.04em]" />
        <p className="mt-3 text-muted">
          If an account exists for <span className="font-medium text-ink">{sentTo}</span>, we&apos;ve sent a link to
          reset your password. It expires in 30 minutes.
        </p>
        <p className="mt-2 text-sm text-muted">Didn&apos;t get it? Check your spam folder, or try again.</p>

        <div className="mt-8 space-y-3">
          <Button size="lg" variant="secondary" className="w-full" onClick={() => setSentTo(null)}>
            Use a different email
          </Button>
        </div>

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
      <RevealText text="Forgot password?" className="text-4xl font-semibold tracking-[-0.04em]" />
      <p className="mt-2 text-muted">Enter the email on your account and we&apos;ll send you a reset link.</p>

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
        <TextField
          label="Email address"
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...form.register("email")}
        />
        <Button
          type="submit"
          size="lg"
          className="w-full"
          loading={requestReset.isPending}
          loadingLabel="Sending link…"
        >
          {requestReset.isPending ? "Sending link…" : "Send reset link"}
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
