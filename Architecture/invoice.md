# Invoice PDF and email

This document describes the invoice feature. After a customer successfully places an order, Zenlora will generate a PDF from the saved order and email it to the customer's verified email address.

## New files

| File | Responsibility |
| --- | --- |
| `components/invoice.tsx` | Defines the PDF layout using React PDF components. Receives saved invoice and order details as props and displays the logo, customer details, products, prices, and totals. |
| `lib/email/send-invoice.ts` | Runs on the server. Passes the saved details to the invoice component, converts it into a PDF buffer using `@react-pdf/renderer`, and sends it as an attachment through Resend. Records the sending result and supports retrying failed attempts. |

The invoice component owns the visual design. PDF conversion and email sending belong in `lib/email/send-invoice.ts`. Order validation and price calculations belong in `lib/store-orders.ts`.

## Existing files to reuse or update

| File | Responsibility in this feature |
| --- | --- |
| `components/common/cartView.tsx` | Continues submitting checkout details to the order API and showing the order confirmation. Any email feedback should reflect the recorded sending result. |
| `app/api/orders/route.ts` | Receives the authenticated checkout request and calls the order creation function. Coordinates sending the invoice after the order is saved. An email failure must still allow a successfully saved order to return checkout success. |
| `lib/store-orders.ts` | Validates checkout details, calculates prices and delivery charges, and saves the order. Retrieves the verified customer email and stores the invoice details needed for generation. Reuses the existing protection against creating the same order twice. |
| `models/Order.ts` | Already stores purchased products, sizes, quantities, prices, delivery details, and totals. Will also store the invoice number, issue date, recipient email, and email sending state, including the provider message ID and attempt timestamps. |
| `models/Customer.ts` | Supplies the customer's verified email address. Save the invoice recipient on the order so later account changes do not change the original invoice record. |
| `lib/email/send-verification-code.ts` | Provides the existing Resend integration pattern and email configuration names to reuse for invoice sending. |
| `lib/mongoose.ts` | Provides the existing database connection for reading orders and recording email attempts. |
| `lib/delivery.ts` | Continues calculating delivery charges during checkout. The invoice uses the charge saved with the order. |
| `.env.local` | Supplies the existing `RESEND_API_KEY` and `EMAIL_FROM` configuration. |
| `package.json` and `package-lock.json` | Record the additional `@react-pdf/renderer` dependency. |

## Invoice contents

- Zenlora logo, store name, and support contact details.
- Invoice number, order number, and issue date.
- Customer name, email, phone number, and delivery address.
- Product names, selected sizes or variants, quantities, unit prices, and line totals.
- Subtotal, delivery charge, and final total in BDT.
- Discounts and taxes when supported and saved on the order.
- Payment method, status, amount paid, and amount due once those fields are supported.
- Return and exchange policy link and order support information.

The existing order model stores order progress, such as pending or shipped. Payment method and payment status still need to be defined before they can appear on invoices. A completed checkout can have payment due on delivery. Confirmed online payment can be marked paid.

Use the saved order values when generating the PDF. This preserves the purchase details if catalog names or prices change later. Choose a PDF font that supports the currency symbol and customer text used on the invoice.

## Checkout and invoice flow

```mermaid
flowchart TD
    A[Customer submits checkout] --> B[app/api/orders/route.ts]
    B --> C[lib/store-orders.ts validates and calculates totals]
    C --> D[models/Customer.ts supplies verified email]
    D --> E[models/Order.ts saves order and invoice details]
    E --> M[Customer receives order confirmation]
    E --> F[After response, send-invoice.ts claims invoice sending attempt]
    F --> G[components/invoice.tsx renders the invoice layout]
    G --> H[send-invoice.ts converts layout into PDF buffer]
    H --> I[Resend sends email with PDF attachment]
    I --> J{Email accepted by Resend?}
    J -->|Yes| K[Record accepted status and message ID]
    J -->|No| L[Record failed attempt for retry]
    L --> N[Retry sending the same invoice]
    N --> F
    I -. Delivery .-> O[Customer mailbox]
```

## Sending and retry behavior

Generate one stable invoice identity for each order. Record sending attempts on that order and claim an attempt before sending, so concurrent checkout requests cannot send duplicate invoices. Use Resend's idempotency support alongside the stored sending state when implementing retries.

Record failures so the same invoice can be sent again. Admins can use the retry button on the orders page. Checkout schedules sending through Next.js after(), so the order response completes before email generation. Reuse the original invoice details for each attempt.

Resend accepting an email confirms that it accepted the sending request. Confirmed mailbox delivery would require processing provider delivery events. Keep the recorded status accurate to the evidence available.

Generate the PDF in server memory and attach it to the email. The email flow requires no customer invoice files in the public folder.

## Implementation details and checks

- New orders store a stable invoice number, issue date, and verified recipient email. Older orders without these fields are skipped.
- The PDF uses a Zenlora wordmark, a bundled Noto Sans Bengali font, and BDT currency labels.
- An atomic sending claim prevents simultaneous attempts. A sending attempt can be reclaimed after ten minutes.
- Resend request acceptance is recorded as accepted. Failed attempts are available for admin retry.
- Attempts with an uncertain provider result older than 23 hours enter review. An administrator must check the provider record before any manual recovery, because Resend retains duplicate-request keys for 24 hours.
- Payment, separate tax, and discount fields remain conditional on future order-model support.
- PDF rendering was checked with Bengali customer details and 50 line items. Mocked provider checks cover attachments, concurrent calls, accepted-send suppression, failure/retry, and expired duplicate-request protection.
- TypeScript and ESLint checks pass. Live customer email delivery requires verification in the deployed environment.
