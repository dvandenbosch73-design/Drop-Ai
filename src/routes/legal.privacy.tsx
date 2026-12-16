import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "~/components/LegalPage";

export const Route = createFileRoute("/legal/privacy")({
  head: () => ({
    meta: [
      { title: "Privacyverklaring — DropAI" },
      { name: "description", content: "Privacyverklaring van DropAI." },
    ],
  }),
  component: () => <LegalPage slug="privacy" />,
});
