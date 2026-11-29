
import {
  initializeApp,
  cert,
  getApps,
} from "firebase-admin/app";

import { getAuth } from "firebase-admin/auth";

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const encodedCredentials = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64;

let serviceAccount: {
  project_id: string;
  client_email: string;
  private_key: string;
};

if (encodedCredentials) {
  // Production: Read credentials from Render environment
  serviceAccount = JSON.parse(
    Buffer.from(encodedCredentials, "base64").toString("utf8")
  );
} else {
  // Local development: Read credentials from JSON file
  const serviceAccountPath = resolve(
    process.cwd(),
    "secrets",
    "circle-service-account.json"
  );

  serviceAccount = JSON.parse(
    readFileSync(serviceAccountPath, "utf8")
  );
}

const firebaseApp =
  getApps().length > 0
    ? getApps()[0]!
    : initializeApp({
        credential: cert({
          projectId: serviceAccount.project_id,
          clientEmail: serviceAccount.client_email,
          privateKey: serviceAccount.private_key,
        }),
      });

export const adminAuth = getAuth(firebaseApp);
