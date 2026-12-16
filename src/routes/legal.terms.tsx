import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "~/components/LegalPage";

export const Route = createFileRoute("/legal/terms")({
  head: () => ({
    meta: [
      { title: "Algemene voorwaarden — DropAI" },
      { name: "description", content: "Algemene voorwaarden van DropAI." },
    ],
  }),
  component: () => <LegalPage slug="terms" />,
});
