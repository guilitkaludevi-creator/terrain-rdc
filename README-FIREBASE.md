# Firebase setup — Terres de Ndjili

## État

Le projet Firebase `terrain-rdc` est indiqué dans `firebase-config.js` et `.firebaserc`. Sa configuration Web est incomplète : ajoutez l’API Key et l’App ID depuis la console Firebase avant d’activer l’application. Aucun déploiement ni compte administrateur n’a encore été créé. Tant que ces valeurs sont absentes, l’app affiche uniquement l’écran de configuration et masque les données d’entreprise.

Après configuration, les comptes peuvent s’authentifier par e-mail et mot de passe. Le client demande un ID token frais et n’affiche l’app qu’après vérification du claim `admin: true`. Firestore applique cette même condition côté serveur à toutes les lectures et écritures. Le navigateur ne peut pas attribuer ce claim.

## Mise en place

1. Créer un projet Firebase au nom des titulaires familiaux et une Web App dans la console. Garder l’identifiant du projet privé dans les échanges internes; la configuration Web côté client n’est pas un secret.
2. Dans **Authentication**, activer le fournisseur e-mail/mot de passe. Créer manuellement un compte puis vérifier l’identité de son propriétaire et son adresse e-mail. Ce scaffold ne crée aucun compte et ne contient aucun mot de passe.
3. Dans `firebase-config.js`, remplacer `REPLACE_WITH_FIREBASE_WEB_API_KEY` et `REPLACE_WITH_FIREBASE_WEB_APP_ID` par les valeurs Web App de la console. Restreindre la clé API aux domaines Firebase Hosting choisis.
4. Installer Firebase CLI et ouvrir une session avec un opérateur autorisé. `.firebaserc` sélectionne déjà le projet `terrain-rdc`.
5. Créer la base Cloud Firestore en mode production puis déployer d’abord les règles strictes : `firebase deploy --only firestore:rules --project <PROJECT_ID>`.
6. Installer Node.js 22 ou plus récent, puis les dépendances du script : `npm install`.
7. Pour attribuer l’unique rôle admin initial, utiliser un poste approuvé, se connecter via Google Application Default Credentials avec un opérateur IAM autorisé (`gcloud auth application-default login`), vérifier l’UID existant dans Firebase Console, puis exécuter :

   ```powershell
   $env:FIREBASE_PROJECT_ID = "<PROJECT_ID>"
   $env:CONFIRM_ADMIN_UID = "<UID_EXISTANT_VERIFIE>"
   node set-admin-claim.mjs $env:CONFIRM_ADMIN_UID
   ```

   Le script utilise ADC, vérifie que l’UID existe déjà et refuse si l’UID de confirmation ne correspond pas. Il préserve les autres custom claims. Il ne crée aucun utilisateur, ne demande aucun mot de passe et ne lit aucune clé de service depuis le dépôt.
8. Tester l’accès avec un compte admin attribué, puis déployer Hosting : `firebase deploy --only hosting --project <PROJECT_ID>`. Déployer les règles à chaque modification de `firestore.rules`.

## Règles et stockage

`firestore.rules` refuse tout accès sauf si l’utilisateur est authentifié et que son ID token contient exactement `admin == true`. Ce claim doit être attribué côté serveur par un opérateur autorisé. Les règles sont obligatoires même si l’interface masque les données; un contrôle d’interface seul ne protège pas Firestore.

L’adaptateur actuel synchronise le dossier de gestion dans un unique document `workspace/main`; il conserve aussi une copie locale dans `localStorage` et efface cette copie à la déconnexion. Le document partagé est simple et adapté uniquement à un pilote avec peu de connexions simultanées : des modifications concurrentes peuvent s’écraser. Il n’offre pas de journal inviolable, chiffrement applicatif, sauvegardes, contrôle par rôle familial, signatures, intégration bancaire ni récupération de compte. Conservez les contrats, titres et pièces d’identité dans un espace documentaire protégé séparé; ne les chargez pas dans les champs texte de l’app.

En cas d’erreur de configuration, de revendication ou de réseau, l’application reste derrière l’écran d’accès. Hors session Firebase, aucune vue de données n’est affichée. Le prototype local historique n’était pas protégé; effacez ses anciennes données de navigateur avant d’utiliser des informations réelles.
