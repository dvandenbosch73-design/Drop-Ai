import { Outlet, createFileRoute } from "@tanstack/react-router";

/** Layout route for /shop and /shop/$slug. */
export const Route = createFileRoute("/shop")({
  component: Outlet,
});
