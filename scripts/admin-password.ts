/**
 * Reset the operator password for the console at /admin.
 *
 *   bun run admin:password          # generate a new password and print it once
 *   bun run admin:seed              # only create it when no file exists yet
 *
 * Only the scrypt hash is written (data/admin-auth.json, mode 0600, gitignored).
 * Every live console session is dropped when the password is reset.
 */

import {
  authFilePath,
  credentialsExist,
  ensureCredentials,
  resetPassword,
} from "../src/lib/admin-auth.server";

const ifMissing = process.argv.includes("--if-missing");

if (ifMissing && credentialsExist()) {
  console.log(`[dropai-admin] operator password already set (${authFilePath()}) — left unchanged.`);
  process.exit(0);
}

try {
  const password = ifMissing ? ensureCredentials() : resetPassword();
  if (!password) {
    console.log(`[dropai-admin] operator password already set (${authFilePath()}) — left unchanged.`);
    process.exit(0);
  }
  // The banner is printed by the auth module; this line makes the value easy to
  // grab from a log with a single grep: `grep 'operator password:'`.
  console.log(`[dropai-admin] operator password: ${password}`);
} catch (error) {
  console.error(
    `[dropai-admin] could not write ${authFilePath()}: ${
      error instanceof Error ? error.message : String(error)
    }`,
  );
  process.exit(1);
}
