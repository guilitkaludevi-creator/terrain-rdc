// Public client configuration placeholder. Firebase web config is not a secret.
// Replace with this project's Web App config from Firebase Console before use.
// Never put Admin SDK credentials or service-account private keys in this file.
export const firebaseConfig = {
  apiKey: "AIzaSyDmhoLBlxu269iburBl9Anb6KJRbPluD0o",
  authDomain: "terrain-rdc.firebaseapp.com",
  projectId: "terrain-rdc",
  storageBucket: "terrain-rdc.firebasestorage.app",
  messagingSenderId: "889906229025",
  appId: "1:889906229025:web:43b070c5b3c8a400329860",
  measurementId: "G-F2E4VNFMKC"
};

export const firebaseConfigured = Object.values(firebaseConfig).every(
  (value) => typeof value === "string" && value.length > 0 && !value.startsWith("REPLACE_WITH_")
);
