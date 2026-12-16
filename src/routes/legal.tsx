import { Outlet, createFileRoute } from "@tanstack/react-router";

/** Layout route for /legal and the individual legal documents. */
export const Route = createFileRoute("/legal")({ component: Outlet });
