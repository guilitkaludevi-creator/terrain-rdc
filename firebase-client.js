import { firebaseConfig, firebaseConfigured } from "./firebase-config.js";

const gate = document.getElementById("authGate");
const appShell = document.getElementById("appShell");
const configNotice = document.getElementById("configNotice");
const authForm = document.getElementById("authForm");
const authMessage = document.getElementById("authMessage");
const gateSignOut = document.getElementById("gateSignOut");
let accessMessage = "";

function showGate(message = "") {
  appShell.hidden = true;
  gate.hidden = false;
  if (message) authMessage.textContent = message;
}

if (!firebaseConfigured) {
  showGate();
} else {
  configNotice.hidden = true;
  authForm.hidden = false;

  try {
    const sdk = "https://www.gstatic.com/firebasejs/13.4.0/";
    const [{ initializeApp }, { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut, getIdTokenResult }, { getFirestore, doc, getDoc, setDoc, serverTimestamp }] = await Promise.all([
      import(sdk + "firebase-app.js"),
      import(sdk + "firebase-auth.js"),
      import(sdk + "firebase-firestore.js")
    ]);
    const app = initializeApp(firebaseConfig);
    const auth = getAuth(app);
    const store = getFirestore(app);
    const stateRef = doc(store, "workspace", "main");
    const localKey = "ndjili-ops-v1";
    let isAdminSession = false;
    let saveQueue = Promise.resolve();

    authForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      authMessage.textContent = "Connexion en cours…";
      try {
        await signInWithEmailAndPassword(auth, document.getElementById("authEmail").value.trim(), document.getElementById("authPassword").value);
        document.getElementById("authPassword").value = "";
      } catch (error) {
        authMessage.textContent = "Connexion refusée. Vérifiez l’adresse, le mot de passe et l’activation de l’authentification par e-mail.";
      }
    });

    async function logout() {
      isAdminSession = false;
      window.__ndjiliFirebaseSave = undefined;
      localStorage.removeItem(localKey);
      await signOut(auth);
      location.reload();
    }
    document.getElementById("signOut").addEventListener("click", logout);
    gateSignOut.addEventListener("click", logout);

    onAuthStateChanged(auth, async (user) => {
      isAdminSession = false;
      window.__ndjiliFirebaseSave = undefined;
      if (!user) {
        showGate(accessMessage);
        gateSignOut.hidden = true;
        return;
      }

      authMessage.textContent = "Vérification du rôle administrateur…";
      try {
        const token = await getIdTokenResult(user, true);
        if (token.claims.admin !== true) {
          accessMessage = "Compte connecté, mais aucun droit administrateur n’est attribué. Contactez l’administrateur autorisé du projet.";
          gateSignOut.hidden = false;
          showGate(accessMessage);
          return;
        }

        const snapshot = await getDoc(stateRef);
        const local = localStorage.getItem(localKey);
        if (snapshot.exists() && snapshot.data().state) {
          const cloudState = JSON.stringify(snapshot.data().state);
          if (local !== cloudState) {
            localStorage.setItem(localKey, cloudState);
            location.reload();
            return;
          }
        } else if (local) {
          // One-time migration of this browser's local prototype state to the admin-only workspace.
          const initialState = JSON.parse(local);
          await setDoc(stateRef, { state: initialState, updatedAt: serverTimestamp() });
        }

        isAdminSession = true;
        accessMessage = "";
        window.__ndjiliFirebaseSave = (state) => {
          if (!isAdminSession) return;
          const safeCopy = JSON.parse(JSON.stringify(state));
          saveQueue = saveQueue.then(() => setDoc(stateRef, { state: safeCopy, updatedAt: serverTimestamp() }))
            .then(() => { const status = document.getElementById("firebaseStatus"); if (status) status.textContent = "Firebase · synchronisé"; })
            .catch(() => { const status = document.getElementById("firebaseStatus"); if (status) status.textContent = "Firebase · erreur de synchronisation"; });
        };
        gate.hidden = true;
        appShell.hidden = false;
        const status = document.getElementById("firebaseStatus");
        if (status) status.textContent = "Firebase · session admin";
      } catch (error) {
        showGate("Accès impossible. Vérifiez la configuration Firebase, le déploiement des règles et la connexion réseau.");
        gateSignOut.hidden = false;
      }
    });
  } catch (error) {
    showGate("Le SDK Firebase n’a pas pu être chargé. Vérifiez la connexion réseau et la configuration de l’application.");
  }
}
