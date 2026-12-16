import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "~/components/AppShell";
import { Card, CardHeader, EmptyState, StatCard, TableShell, Td, Th } from "~/components/ui";
import { DIAMETERS, PARTS, POLE_COUNTS, choiceLabel, listInterestSignups } from "~/lib/interest";
import type { InterestSignupRow, ListInterestResult } from "~/lib/interest";

export const Route = createFileRoute("/admin/signups")({
  head: () => ({
    meta: [
      { title: "Interest sign-ups — DropAI admin" },
      { name: "robots", content: "noindex" },
    ],
  }),
  // Runs on the server, behind the /admin layout guard, and the server function
  // itself calls adminGate() first — the data is unreachable without a session.
  loader: async (): Promise<ListInterestResult> => {
    try {
      return await listInterestSignups({ data: { limit: 200 } });
    } catch {
      return { ok: false, error: "The sign-ups could not be read." };
    }
  },
  component: SignupsPage,
});

/** Stable, timezone-independent timestamp (UTC) so SSR and hydration agree. */
function stamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return `${date.toISOString().slice(0, 16).replace("T", " ")} UTC`;
}

function SignupsPage() {
  const result = Route.useLoaderData();
  const rows: InterestSignupRow[] = result.ok ? result.rows : [];
  const total = result.ok ? result.total : 0;

  const uniqueEmails = new Set(rows.map((row) => row.email)).size;

  return (
    <AppShell
      title="Interest sign-ups"
      subtitle="People who asked to be told when their trampoline size is available — from the public interest page."
    >
      {!result.ok ? (
        <Card>
          <CardHeader title="Could not read the sign-ups" meta={result.error} />
        </Card>
      ) : null}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label="Sign-ups"
          value={String(total)}
          period="all time"
          hint="Rows in interest_signups"
          accent
        />
        <StatCard
          label="Shown"
          value={String(rows.length)}
          period="newest first"
          hint="Up to 200 rows per view"
        />
        <StatCard
          label="Unique e-mails"
          value={String(uniqueEmails)}
          period="in this view"
          hint="One address can sign up for several sizes"
        />
        <StatCard
          label="Source"
          value="Public site"
          period="no ad channel yet"
          hint="Organic interest only"
        />
      </div>

      <Card className="mt-4 sm:mt-5">
        <CardHeader
          title="All sign-ups"
          meta={`${total} total · newest first`}
        />
        {rows.length === 0 ? (
          <EmptyState message="No sign-ups yet." />
        ) : (
          <TableShell>
            <thead>
              <tr>
                <Th>Received</Th>
                <Th>E-mail</Th>
                <Th>Diameter</Th>
                <Th>Poles</Th>
                <Th>Part</Th>
                <Th>Note</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <Td className="whitespace-nowrap text-xs text-muted">{stamp(row.createdAt)}</Td>
                  <Td className="break-all">{row.email}</Td>
                  <Td className="whitespace-nowrap">{choiceLabel(DIAMETERS, row.diameter)}</Td>
                  <Td className="whitespace-nowrap">{choiceLabel(POLE_COUNTS, row.poleCount)}</Td>
                  <Td className="whitespace-nowrap">{choiceLabel(PARTS, row.part)}</Td>
                  <Td className="max-w-[22rem] text-xs text-muted">{row.note ?? "—"}</Td>
                </tr>
              ))}
            </tbody>
          </TableShell>
        )}
      </Card>

      <p className="mt-4 text-xs leading-relaxed text-faint">
        What this shows and what it does not: a sign-up is attention, not a sale. Nobody could order
        anything — there is no supplier, no stock, no delivery time and no payment. Ask for deletion
        requests at the address on /privacy.
      </p>
    </AppShell>
  );
}
