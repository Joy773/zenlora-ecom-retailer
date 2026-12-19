import "server-only";

import { Resend } from "resend";

type VerificationEmailResult =
  | { sent: true }
  | { sent: false; error: string };

function reportDeliveryFailure(error: unknown) {
  if (process.env.NODE_ENV === "production") return;

  const failure = error as {
    name?: string;
    message?: string;
    statusCode?: number;
    cause?: { code?: string };
  } | null;
  const message = String(failure?.message ?? "Email delivery failed.")
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[email]")
    .replace(/re_[A-Za-z0-9_-]+/g, "[redacted]");

  console.error("[verification-email] Delivery failed", {
    name: failure?.name,
    statusCode: failure?.statusCode,
    message,
    connectionCode: failure?.cause?.code,
  });
}

export async function sendVerificationCode(
  email: string,
  code: string,
): Promise<VerificationEmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (!apiKey || !from) {
    return {
      sent: false,
      error: "Email delivery is not configured.",
    };
  }

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from,
      replyTo: "zenlora@gmail.com",
      to: email,
      subject: "Your Zenlora verification code",
      text: `Your Zenlora verification code is ${code}. It expires in 10 minutes.`,
      html: `<p>Your Zenlora verification code is:</p><p style="font-size: 28px; font-weight: 700; letter-spacing: 6px;">${code}</p><p>This code expires in 10 minutes.</p>`,
    });

    if (error) {
      reportDeliveryFailure(error);
      return { sent: false, error: error.message };
    }

    return { sent: true };
  } catch (error) {
    reportDeliveryFailure(error);
    return {
      sent: false,
      error: error instanceof Error ? error.message : "Email delivery failed.",
    };
  }
}
