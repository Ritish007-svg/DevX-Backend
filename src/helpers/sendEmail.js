// New: Brevo's web address for sending a transactional email
const BREVO_URL = "https://api.brevo.com/v3/smtp/email";

// Changed: same name and same arguments as before, so signup and the template don't change
const run = async (toAddress, { subject, html, text }) => {
  // New: sends the email request to Brevo over HTTPS, which Render's free plan allows
  const response = await fetch(BREVO_URL, {
    method: "POST",
    headers: {
      // New: the API key proves the request is yours
      "api-key": process.env.BREVO_API_KEY,
      // New: tells Brevo that the body is JSON
      "content-type": "application/json",
      // New: tells Brevo that we want JSON back
      accept: "application/json",
    },
    // New: gives up after 10 seconds so signup doesn't hang
    signal: AbortSignal.timeout(10000),
    body: JSON.stringify({
      // New: the verified sender, with a display name that recipients see
      sender: { name: "DevX", email: process.env.BREVO_SENDER_EMAIL },
      // New: the receiver of the code
      to: [{ email: toAddress }],
      // New: the subject from the template
      subject,
      // New: the pretty HTML version from the template
      htmlContent: html,
      // New: the plain-text version from the template
      textContent: text,
    }),
  });

  // New: if Brevo refused the email, throw an error that says why
  if (!response.ok) {
    // New: reads Brevo's error message, with a fallback if the body isn't JSON
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(`Brevo error ${response.status}: ${errorBody.message || "unknown error"}`);
  }

  // New: returns Brevo's success reply, which includes a message ID
  return response.json();
};

// Same as before: exports run so your routes can use it
module.exports = { run };