
const fs = require("fs");
const crypto = require("crypto");

try {
  const account = JSON.parse(
    fs.readFileSync(
      "./secrets/circle-service-account.json",
      "utf8"
    )
  );

  const key = account.private_key?.replace(/\\n/g, "\n");

  console.log("Project ID:", !!account.project_id);
  console.log("Client Email:", !!account.client_email);
  console.log("Private Key Present:", !!key);
  console.log("Private Key Length:", key?.length);
  console.log(
    "PEM Header Valid:",
    key?.startsWith("-----BEGIN PRIVATE KEY-----")
  );
  console.log(
    "PEM Footer Valid:",
    key?.trim().endsWith("-----END PRIVATE KEY-----")
  );

  crypto.createPrivateKey(key);

  console.log("Private Key Validation: SUCCESS");
} catch (error) {
  console.log("Private Key Validation: FAILED");
  console.log(error.message);
}

