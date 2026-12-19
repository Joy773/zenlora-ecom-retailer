import { Document, Page, Text, View, Link, StyleSheet, Font } from "@react-pdf/renderer";

import path from "node:path";

Font.register({ family: "Invoice", src: path.join(process.cwd(), "assets/fonts/NotoSansBengali.ttf") });

export type InvoiceDetails = {
  invoiceNumber: string;
  issuedAt: Date;
  orderNumber: string;
  paymentMethod: "cash_on_delivery";
  email: string;
  policyUrl: string;
  deliveryDetails: { fullName: string; contact: string; address: string; city: string; zipCode: string };
  items: { productName: string; variantSize?: string; quantity: number; unitPrice: number; originalUnitPrice?: number; discountTotal?: number; lineTotal: number }[];
  subtotal: number;
  deliveryFee: number;
  total: number;
};

const styles = StyleSheet.create({
  page: { backgroundColor: "#ffffff", padding: 40, fontFamily: "Invoice", fontSize: 10, color: "#34405a", lineHeight: 1.5 },
  logo: { fontSize: 26, letterSpacing: 4, marginBottom: 12 },
  title: { fontSize: 18, marginBottom: 12 },
  section: { marginBottom: 20 },
  row: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "#eeeeee", paddingVertical: 8 },
  product: { width: "38%", paddingRight: 8 },
  number: { width: "15.5%", textAlign: "right" },
  total: { textAlign: "right", marginTop: 12 },
});
const money = (value: number) => `BDT ${value.toFixed(2)}`;

export default function Invoice({ details }: { details: InvoiceDetails }) {
  const address = details.deliveryDetails;
  return (
    <Document title={details.invoiceNumber} author="Zenlora" creationDate={details.issuedAt} modificationDate={details.issuedAt}>
      <Page size="A4" style={styles.page}>
        <Text style={styles.logo}>ZENLORA</Text>
        <Text style={styles.title}>Invoice</Text>
        <View style={styles.section}>
          <Text>{details.invoiceNumber} · Order {details.orderNumber}</Text>
          <Text>Issued {details.issuedAt.toLocaleDateString("en-GB", { timeZone: "Asia/Dhaka" })}</Text>
          <Text>Support · zenlorabd@gmail.com</Text>
          <Text>Payment method · Cash on Delivery</Text>
        </View>
        <View style={styles.section}>
          <Text>{address.fullName}</Text>
          <Text>{details.email} · {address.contact}</Text>
          <Text>{address.address}, {address.city} {address.zipCode}</Text>
        </View>
        <View style={styles.row} fixed>
          <Text style={styles.product}>Product / size</Text>
          <Text style={styles.number}>Quantity</Text>
          <Text style={styles.number}>Price</Text>
          <Text style={styles.number}>Discount</Text>
          <Text style={styles.number}>Total</Text>
        </View>
        {details.items.map((item, index) => (
          <View key={index} style={styles.row} wrap={false}>
            <Text style={styles.product}>{item.productName}{item.variantSize ? ` · ${item.variantSize}` : ""}</Text>
            <Text style={styles.number}>{item.quantity}</Text>
            <Text style={styles.number}>{money(item.originalUnitPrice ?? item.unitPrice)}</Text>
            <Text style={styles.number}>{item.discountTotal === undefined ? "—" : money(item.discountTotal)}</Text>
            <Text style={styles.number}>{money(item.lineTotal)}</Text>
          </View>
        ))}
        <View style={styles.total} wrap={false}>
          <Text>Subtotal {money(details.subtotal)}</Text>
          <Text>Delivery {money(details.deliveryFee)}</Text>
          <Text>Total {money(details.total)}</Text>
        </View>
        <Link src={details.policyUrl}>Return and exchange policy</Link>
      </Page>
    </Document>
  );
}
