import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "~/components/LegalPage";

export const Route = createFileRoute("/legal/shipping")({
  head: () => ({
    meta: [
      { title: "Verzending en levering — DropAI" },
      { name: "description", content: "Verzending en levering van DropAI." },
    ],
  }),
  component: () => <LegalPage slug="shipping" />,
});
