import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "~/components/LegalPage";

export const Route = createFileRoute("/legal/returns")({
  head: () => ({
    meta: [
      { title: "Herroepingsrecht en retourneren — DropAI" },
      { name: "description", content: "Herroepingsrecht en retourneren van DropAI." },
    ],
  }),
  component: () => <LegalPage slug="returns" />,
});
