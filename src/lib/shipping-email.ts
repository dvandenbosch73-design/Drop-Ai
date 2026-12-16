/**
 * The Dutch shipping-confirmation e-mail — as TEXT ONLY.
 *
 * ============================================================================
 * NOTHING HERE SENDS ANYTHING. This module has no mail transport, no API key,
 * no fetch and no SMTP: it is a pure function that turns an order into the
 * subject + body an e-mail provider WOULD deliver. The console renders it in a
 * preview frame marked "not sent". There is no e-mail provider connected to
 * this shop, and no message is ever delivered to the address on the order.
 * ============================================================================
 *
 * HONESTY RULES for the copy below:
 *  - No delivery date and no delivery window: no carrier has quoted one.
 *  - No "your parcel is on its way" claim beyond "the order is marked shipped
 *    by the shop" — the tracking number is whatever the operator typed in, not
 *    a carrier feed.
 *  - When no tracking number was recorded, the e-mail says exactly that. It
 *    never invents one.
 */

import {
  formatAddress,
  type OrderItemRecord,
  type OrderRecord,
} from "~/lib/order-types";

export interface ShippingEmailPreview {
  subject: string;
  body: string;
}

function formatDateTimeNl(iso: string): string {
  return new Date(iso).toLocaleString("nl-NL", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Build the shipping confirmation.
 *
 * @param order     the stored order row (shipped_at is read from the events)
 * @param items     the stored line items
 * @param shippedAt ISO timestamp of the shipped event, if one exists
 * @param orderUrl  absolute or relative URL of /order/<token>
 */
export function buildShippingEmail({
  order,
  items,
  shippedAt,
  orderUrl,
}: {
  order: OrderRecord;
  items: OrderItemRecord[];
  shippedAt: string | null;
  orderUrl: string;
}): ShippingEmailPreview {
  const firstName = order.firstName;
  const subject = `Je bestelling ${order.orderNumber} is verzonden`;

  const shippedLine = shippedAt
    ? `Verzonden op: ${formatDateTimeNl(shippedAt)}`
    : "Verzonden op: datum niet vastgelegd";

  const trackingLine = order.trackingNumber
    ? `Track & trace: ${order.trackingNumber}`
    : "Track & trace: er is geen trackingnummer vastgelegd voor deze zending.";

  const productLines = items
    .map((item) => `  - ${item.productName} (${item.sku}) × ${item.qty}`)
    .join("\n");

  const body = [
    `Hallo ${firstName},`,
    "",
    `Je bestelling ${order.orderNumber} is door ons als verzonden geregistreerd.`,
    "",
    `Bestelnummer: ${order.orderNumber}`,
    shippedLine,
    trackingLine,
    "",
    "Wat er onderweg is:",
    productLines,
    "",
    "Je kunt je bestelling op elk moment bekijken op:",
    orderUrl,
    "",
    "Bezorgadres:",
    formatAddress(order),
    "",
    "Heb je een vraag over je bestelling, of wil je een retour aanmelden? Dat kan via",
    "de orderpagina hierboven. Op de orderpagina staat ook hoe je binnen 14 dagen",
    "gebruikmaakt van je herroepingsrecht.",
    "",
    "Groet,",
    "DropAI",
  ].join("\n");

  return { subject, body };
}

/** Subject + body as one copyable string. */
export function shippingEmailAsText(preview: ShippingEmailPreview): string {
  return `Onderwerp: ${preview.subject}\n\n${preview.body}`;
}
