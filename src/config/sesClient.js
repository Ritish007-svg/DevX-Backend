// New: loads the SES client class from the AWS SDK package we just installed
const { SESClient } = require("@aws-sdk/client-ses");

// New: creates the connection to SES using the region and keys from your .env file
const sesClient = new SESClient({
  // New: tells the client to use the Sydney region from .env
  region: process.env.AWS_REGION,
  // New: groups the "username" and "password" that prove the request is yours
  credentials: {
    // New: the access key ID from .env
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    // New: the secret access key from .env
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

// New: exports the client so the send-email file can import it
module.exports = { sesClient };