import "server-only";
import { randomUUID } from "node:crypto";
import { renderToBuffer } from "@react-pdf/renderer";
import { Resend } from "resend";
import Invoice from "@/components/invoice";
import { Order } from "@/models/Order";
import { connectMongoose } from "@/lib/mongoose";
import { siteUrl } from "@/lib/site-url";

export async function sendInvoice(orderNumber: string): Promise<void> {
  const token = randomUUID();
  try {
    await connectMongoose();
    const order = await Order.findOneAndUpdate(
      {
        orderNumber,
        invoiceEmail: { $type: "string" },
        invoiceNumber: { $type: "string" },
        $or: [
          { invoiceEmailStatus: { $in: ["pending", "failed"] } },
          { invoiceEmailStatus: "sending", invoiceAttemptAt: { $lt: new Date(Date.now() - 10 * 60_000) } },
        ],
      },
      { $set: { invoiceEmailStatus: "sending", invoiceAttemptAt: new Date(), invoiceAttemptToken: token } },
      { new: true },
    ).lean();
    if (!order) return;
    // Resend retains idempotency keys for 24 hours. Older uncertain sends need review.
    if (order.invoiceProviderAttemptAt && order.invoiceProviderAttemptAt.getTime() < Date.now() - 23 * 60 * 60_000) {
      await Order.updateOne({ orderNumber, invoiceAttemptToken: token }, {
        $set: { invoiceEmailStatus: "review" },
      });
      return;
    }
    if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) throw new Error("Email configuration missing");
    const content = await renderToBuffer(Invoice({
      details: {
        invoiceNumber: order.invoiceNumber!,
        issuedAt: order.invoiceIssuedAt!,
        orderNumber: order.orderNumber,
        paymentMethod: "cash_on_delivery",
        email: order.invoiceEmail!,
        policyUrl: new URL("/Refund-Exchange", siteUrl).href,
        deliveryDetails: order.deliveryDetails,
        items: order.items,
        subtotal: order.subtotal,
        deliveryFee: order.deliveryFee,
        total: order.total,
      },
    }));
    await Order.updateOne(
      { orderNumber, invoiceAttemptToken: token, invoiceProviderAttemptAt: { $exists: false } },
      { $set: { invoiceProviderAttemptAt: new Date() } },
    );
    const { data, error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: process.env.EMAIL_FROM,
      replyTo: "zenlora@gmail.com",
      to: order.invoiceEmail!,
      subject: `Your Zenlora invoice ${order.invoiceNumber}`,
      text: `Thank you for your order ${order.orderNumber}. Your invoice is attached. For help, contact zenlorabd@gmail.com.`,
      attachments: [{ filename: `${order.invoiceNumber}.pdf`, content }],
    }, { idempotencyKey: `invoice/${order.invoiceNumber}` });
    if (error || !data) {
      await Order.updateOne({ orderNumber, invoiceAttemptToken: token }, {
        $set: { invoiceEmailStatus: "failed" },
      });
      return;
    }
    await Order.updateOne({ orderNumber, invoiceAttemptToken: token }, {
      $set: { invoiceEmailStatus: "accepted", invoiceMessageId: data.id, invoiceAcceptedAt: new Date() },
    });
  } catch {
    // Avoid logging customer details, PDF contents, or provider credentials.
    console.error("[invoice-email] Invoice attempt failed.");
    try {
      await Order.updateOne({ orderNumber, invoiceAttemptToken: token, invoiceEmailStatus: "sending" }, {
        $set: { invoiceEmailStatus: "failed" },
      });
    } catch {
      console.error("[invoice-email] Could not record failed attempt.");
    }
  }
}
