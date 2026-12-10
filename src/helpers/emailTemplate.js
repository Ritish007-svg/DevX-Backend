// Same as before: all brand colors in one place
const BRAND = {
  pageBg: "#FFF9ED",
  cardBg: "#000000",
  border: "#2a2a2a",
  text: "#ffffff",
  muted: "#a3a3a3",
  accent: "#F26B3A",
  footerText: "#6b6455",
};

// Changed: new block that holds the fonts, so you can change them in one place
const FONTS = {
  // Changed: Sedan SC for headings, with Georgia as the fallback if the font doesn't load
  heading: "'Sedan SC', Georgia, 'Times New Roman', serif",
  // Changed: Borel for paragraphs, with a readable sans-serif fallback
  body: "'Borel', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  // Changed: the code keeps a monospace font so the digits stay clear and evenly spaced
  code: "'SF Mono', Menlo, Consolas, 'Courier New', monospace",
};

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const verificationEmail = ({ name, code, expiresInMinutes = 10 }) => {
  const safeName = escapeHtml(name || "there");
  const subject = `Your DevX verification code: ${code}`;

  const text = `Hey ${name || "there"},\n\nYour DevX verification code is ${code}.\nIt expires in ${expiresInMinutes} minutes.\n\nIf you didn't request this, you can safely ignore this email.\n\n- Team DevX`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${subject}</title>
  <!-- Changed: loads Sedan SC and Borel from Google Fonts in email apps that allow it -->
  <link href="https://fonts.googleapis.com/css2?family=Borel&family=Sedan+SC&display=swap" rel="stylesheet" />
</head>
<body style="margin:0;padding:0;background-color:${BRAND.pageBg};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">
    Your DevX verification code is ${code}. It expires in ${expiresInMinutes} minutes.
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${BRAND.pageBg}" style="background-color:${BRAND.pageBg};">
    <tr>
      <td align="center" style="padding:32px 16px;">

        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${BRAND.cardBg}" style="max-width:560px;background-color:${BRAND.cardBg};border-radius:28px;overflow:hidden;">

          <tr>
            <td height="6" bgcolor="${BRAND.accent}" style="height:6px;line-height:6px;font-size:0;background-color:${BRAND.accent};">&nbsp;</td>
          </tr>

          <tr>
            <td align="center" style="padding:32px 32px 8px 32px;">
              <!-- Changed: logo text uses the heading font, and small-caps is removed because Sedan SC is already small caps -->
              <span style="font-family:${FONTS.heading};font-size:32px;font-weight:400;color:${BRAND.text};letter-spacing:1px;"><span style="color:${BRAND.accent};">&lt;/&gt;</span>&nbsp;DevX</span>
              <!-- Changed: tagline uses the body font (Borel) -->
              <div style="font-family:${FONTS.body};font-size:17px;color:${BRAND.muted};margin-top:8px;">Find your dev crew</div>
            </td>
          </tr>

          <tr>
            <td style="padding:24px 32px 8px 32px;color:${BRAND.text};">
              <!-- Changed: main heading uses Sedan SC -->
              <h1 style="margin:0 0 12px 0;font-family:${FONTS.heading};font-size:26px;font-weight:400;color:${BRAND.text};">Hey ${safeName} 👋</h1>
              <!-- Changed: paragraph uses Borel, with slightly larger size and line height so it stays easy to read -->
              <p style="margin:0;font-family:${FONTS.body};font-size:16px;line-height:26px;color:${BRAND.text};">
                Welcome to DevX! Use the code below to verify your email and start matching with devs who share your stack.
              </p>
            </td>
          </tr>

          <tr>
            <td align="center" style="padding:24px 32px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <!-- Changed: code font now comes from the FONTS block, same monospace look as before -->
                  <td align="center" bgcolor="#ffffff" style="background-color:#ffffff;border-radius:999px;padding:16px 40px;font-family:${FONTS.code};font-size:34px;font-weight:700;letter-spacing:10px;color:#000000;">
                    ${code}
                  </td>
                </tr>
              </table>
              <!-- Changed: expiry note uses Borel -->
              <p style="margin:14px 0 0 0;font-family:${FONTS.body};font-size:14px;color:${BRAND.muted};">
                This code expires in ${expiresInMinutes} minutes.
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:0 32px 32px 32px;">
              <hr style="border:none;border-top:1px solid ${BRAND.border};margin:0 0 20px 0;" />
              <!-- Changed: the "didn't request this" note uses Borel -->
              <p style="margin:0;font-family:${FONTS.body};font-size:14px;line-height:22px;color:${BRAND.muted};">
                Didn't request this? You can safely ignore this email. Nobody can use this code without access to your inbox.
              </p>
            </td>
          </tr>
        </table>

        <!-- Changed: footer uses Borel too -->
        <p style="margin:20px 0 0 0;font-family:${FONTS.body};font-size:13px;color:${BRAND.footerText};">
          &copy; 2026 DevX &middot; Built by developers, for developers
        </p>

      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, html, text };
};

module.exports = { verificationEmail };