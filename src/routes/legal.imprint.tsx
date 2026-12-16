import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "~/components/LegalPage";

export const Route = createFileRoute("/legal/imprint")({
  head: () => ({
    meta: [
      { title: "Colofon — DropAI" },
      { name: "description", content: "Colofon van DropAI." },
    ],
  }),
  component: () => <LegalPage slug="imprint" />,
});
