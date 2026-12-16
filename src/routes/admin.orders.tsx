import { Outlet, createFileRoute } from "@tanstack/react-router";

/**
 * Layout route for /admin/orders. It only passes the outlet through so that
 * /admin/orders (the table) and /admin/orders/$id (one order) can coexist —
 * same pattern as /admin itself.
 */
export const Route = createFileRoute("/admin/orders")({
  component: Outlet,
});
