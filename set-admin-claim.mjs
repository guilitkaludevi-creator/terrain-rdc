import { applicationDefault, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const uid = process.argv[2];
const projectId = process.env.FIREBASE_PROJECT_ID || process.env.GCLOUD_PROJECT;

if (!uid || !projectId) {
  console.error("Usage: FIREBASE_PROJECT_ID=<project-id> CONFIRM_ADMIN_UID=<uid> node scripts/set-admin-claim.mjs <existing-auth-uid>");
  process.exit(2);
}
if (process.env.CONFIRM_ADMIN_UID !== uid) {
  console.error("Refusing to change claims: set CONFIRM_ADMIN_UID to the exact existing Auth UID you have independently verified.");
  process.exit(2);
}

const app = initializeApp({ projectId, credential: applicationDefault() });
const auth = getAuth(app);
// getUser fails if this UID is not already registered; this script never creates users.
const user = await auth.getUser(uid);
if (user.disabled) {
  console.error("Refusing to grant admin to a disabled Auth user.");
  process.exit(2);
}
if (!user.emailVerified) {
  console.error("Refusing to grant admin to an unverified email. Verify the existing user's address first.");
  process.exit(2);
}

const claims = { ...(user.customClaims || {}), admin: true };
await auth.setCustomUserClaims(uid, claims);
console.log(`Granted admin claim to existing Auth UID ${uid} in project ${projectId}. The user must refresh their sign-in token.`);
