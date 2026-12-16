import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";

import { ADMIN_LOGIN_PATH } from "~/lib/admin-auth-shared";
import { getAdminSession } from "~/lib/admin-auth";

/**
 * Layout route for the operator console — and the gate in front of it.
 *
 * `beforeLoad` runs on the server for every document request and on the client
 * for every client-side navigation. When there is no valid operator session the
 * route tree below is never rendered and the browser is redirected (302) to
 * /admin/login, so no order data reaches an unauthenticated response.
 *
 * This is the first of two locks: each console server function also calls
 * `adminGate()`, so calling an endpoint directly is refused as well.
 */
export const Route = createFileRoute("/admin")({
  beforeLoad: async () => {
    const session = await getAdminSession();
    if (!session.authenticated) {
      throw redirect({ to: ADMIN_LOGIN_PATH, statusCode: 302, replace: true });
    }
    return { admin: session };
  },
  component: Outlet,
});
