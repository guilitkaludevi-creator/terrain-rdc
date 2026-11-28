// Public client configuration placeholder. Firebase web config is not a secret.
// Replace with this project's Web App config from Firebase Console before use.
// Never put Admin SDK credentials or service-account private keys in this file.
export const firebaseConfig = {
  apiKey: "REPLACE_WITH_FIREBASE_WEB_API_KEY",
  authDomain: "terrain-rdc.firebaseapp.com",
  projectId: "terrain-rdc",
  appId: "REPLACE_WITH_FIREBASE_WEB_APP_ID"
};

export const firebaseConfigured = Object.values(firebaseConfig).every(
  (value) => typeof value === "string" && value.length > 0 && !value.startsWith("REPLACE_WITH_")
);
