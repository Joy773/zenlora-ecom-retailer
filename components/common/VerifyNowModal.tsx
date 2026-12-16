"use client";

import { startTransition, useActionState, useEffect, useId, useRef } from "react";
import { HiOutlineXMark } from "react-icons/hi2";
import { customerAuth, verifySignedInCustomer, type CustomerAuthState } from "@/lib/customer-auth";

type VerifyNowModalProps = {
  open: boolean;
  onClose: () => void;
  onVerified: () => void;
  initialState?: CustomerAuthState;
  onBackToLogin?: () => void;
};

export default function VerifyNowModal({ open, onClose, onVerified, initialState, onBackToLogin }: VerifyNowModalProps) {
  const [state, formAction, pending] = useActionState(
    initialState ? customerAuth : verifySignedInCustomer,
    initialState ?? {} as CustomerAuthState,
  );
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    if (!open || initialState || started.current) return;
    started.current = true;
    const data = new FormData();
    data.set("intent", "start");
    startTransition(() => formAction(data));
  }, [open, formAction, initialState]);

  useEffect(() => {
    if (state.verified) onVerified();
  }, [state.verified, onVerified]);

  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab") return;
      const elements = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not(:disabled), input:not([type="hidden"]):not(:disabled), [tabindex="0"]',
      );
      if (!elements?.length) return;
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center px-4 py-6">
      <div className="absolute inset-0 bg-foreground/35" onClick={onClose} aria-hidden="true" />
      <div ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={titleId}
        className="relative z-10 max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl border border-primary bg-background p-6 shadow-lg outline-none sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-accent uppercase">Zenlora</p>
            <h2 id={titleId} className="mt-2 font-serif text-3xl font-normal italic leading-none text-foreground sm:text-4xl">
              {state.verified ? "Email verified" : "Verify your email"}
            </h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close verification modal"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-foreground/55 transition-colors hover:bg-primary/60 hover:text-foreground">
            <HiOutlineXMark className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-7 flex flex-col gap-5">
          {state.verificationChallengeId && !state.verified ? (
            <>
              <p className="text-sm text-foreground/70">Enter the six-digit code sent to <span className="font-semibold text-foreground">{state.verificationEmail}</span>.</p>
              <form action={formAction} className="flex flex-col gap-5">
                <input type="hidden" name="intent" value="verify" />
                <input type="hidden" name="email" value={state.verificationEmail ?? ""} />
                <input type="hidden" name="challengeId" value={state.verificationChallengeId} />
                <label className="flex flex-col gap-2">
                  <span className="text-xs font-medium text-foreground/70">Verification code</span>
                  <input type="text" name="code" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required
                    className="w-full rounded-full border border-primary bg-white px-4 py-3 text-center text-xl font-semibold tracking-[0.35em] text-foreground outline-none placeholder:text-foreground/35 focus:border-accent"
                    placeholder="000000" onInput={(event) => {
                      event.currentTarget.value = event.currentTarget.value.replace(/\D/g, "").slice(0, 6);
                    }} />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button type="submit" disabled={pending} className="rounded-full bg-accent px-3 py-3 text-sm font-semibold text-white hover:bg-accent/90 disabled:opacity-60">
                    {pending ? "Please wait..." : "Verify email"}
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-full border border-primary px-3 py-3 text-sm font-semibold text-foreground/70 transition-colors hover:bg-primary/50 hover:text-foreground"
                  >
                    Verify Later
                  </button>
                </div>
              </form>
              <form action={formAction} className="text-center">
                <input type="hidden" name="intent" value="resend" />
                <input type="hidden" name="email" value={state.verificationEmail ?? ""} />
                <input type="hidden" name="challengeId" value={state.verificationChallengeId} />
                <button type="submit" disabled={pending} className="text-xs font-semibold text-accent hover:underline disabled:opacity-60">Resend code</button>
              </form>
            </>
          ) : !state.verified ? (
            <form action={formAction}>
              <input type="hidden" name="intent" value="start" />
              <button type="submit" disabled={pending} className="w-full rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">
                {pending ? "Sending code..." : "Send verification code"}
              </button>
            </form>
          ) : (
            <button type="button" onClick={onClose} className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white">Done</button>
          )}
          {state.error || state.success ? (
            <p className={`text-center text-xs text-accent`} role={state.error ? "alert" : "status"}>
              {state.error ?? state.success}
            </p>
          ) : null}
          {!state.verified && !state.verificationChallengeId ? (
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-full border border-primary px-5 py-3 text-sm font-semibold text-foreground/70 transition-colors hover:bg-primary/50 hover:text-foreground"
            >
              Verify Later
            </button>
          ) : null}
          {onBackToLogin && !state.verified ? (
            <button type="button" onClick={onBackToLogin} className="text-center text-xs text-foreground/55 hover:text-foreground">
              Back to login
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
