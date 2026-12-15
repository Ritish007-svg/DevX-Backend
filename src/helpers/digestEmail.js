// make names safe to put inside HTML (stops special characters breaking the layout)
const escapeHtml = (text) =>
  String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// takes the request count and the sender names, and returns the subject, html and text
const buildDigestEmail = ({ count, senderNames }) => {
  // "request" for 1, "requests" for more
  const word = count === 1 ? "request" : "requests";

  // readable list of ALL names: "Ram", or "Ram and Sita", or "Ram, Sita and Hari"
  const namesText =
    senderNames.length === 1
      ? senderNames[0]
      : `${senderNames.slice(0, -1).join(", ")} and ${senderNames[senderNames.length - 1]}`;

  // link for the button: the first address in FRONTEND_URL
  const siteUrl = (process.env.FRONTEND_URL || "http://localhost:5173").split(",")[0].trim().replace(/\/$/, "");

  // inbox subject: names for up to 3 senders, only the count when there are more
  const subject =
    senderNames.length <= 3
      ? `You have ${count} pending connection ${word} from ${namesText}`
      : `You have ${count} pending connection ${word} on DevX`;

  // plain-text version for apps that cannot show HTML
  const text = `You have ${count} pending connection ${word} from ${namesText}. Log in to DevX to accept or reject.`;

  // ADDED: only the first 3 senders get a card in the email
  const shownNames = senderNames.slice(0, 3);

  // ADDED: how many senders did not fit (0 when there are 3 or fewer)
  const extra = senderNames.length - shownNames.length;

  // ADDED: the button says "View all N requests" when more than 3 senders, otherwise "View requests"
  const buttonLabel = extra > 0 ? `View all ${count} requests` : "View requests";

  // the cards are built from shownNames (max 3). Same look as before, with less vertical padding
  const nameLines = shownNames
    .map(
      (n) => `
    <tr><td style="padding:4px 0;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;border:1px solid #eadfca;border-radius:16px;">
        <tr>
          <td width="58" style="padding:8px 0 8px 14px;">
            <div style="width:42px;height:42px;line-height:42px;border-radius:50%;background:#000000;color:#fff8ee;text-align:center;font-family:Georgia,'Times New Roman',serif;font-size:19px;">${escapeHtml(n.trim().charAt(0).toUpperCase())}</div>
          </td>
          <td style="padding:8px 14px 8px 6px;font-family:Georgia,'Times New Roman',serif;text-align:left;">
            <div style="font-size:17px;color:#000000;"><b>${escapeHtml(n)}</b></div>
            <div style="font-size:13px;color:#8a7f6d;padding-top:2px;">wants to team up with you</div>
          </td>
        </tr>
      </table>
    </td></tr>`
    )
    .join("");

  // a small "+ N more waiting" line under the cards, only when there are more than 3 senders
  const moreLine =
    extra > 0
      ? `<tr><td align="center" style="padding:6px 0 0 0;font-family:Georgia,'Times New Roman',serif;font-size:15px;color:#8a7f6d;">+ ${extra} more ${extra === 1 ? "request" : "requests"} waiting</td></tr>`
      : "";

  // the DevX-styled design (black page, cream card, black pill button)
  const html = `
<table width="100%" cellpadding="0" cellspacing="0" style="background:#000000;padding:24px 12px;">
  <tr><td align="center">
   <table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#fff8ee;border:3px solid #fff8ee;border-collapse:separate;border-radius:28px;overflow:hidden;">

      <tr><td align="center" style="background:#111111;padding:16px 0;font-family:Georgia,'Times New Roman',serif;font-size:26px;letter-spacing:6px;color:#fff8ee;">DEVX</td></tr>

      <tr><td align="center" style="padding:20px 28px 0 28px;">
        <div style="width:60px;height:60px;line-height:60px;border-radius:50%;background:#000000;color:#fff8ee;text-align:center;font-family:Georgia,'Times New Roman',serif;font-size:28px;margin:0 auto;">${count}</div>
      </td></tr>

      <tr><td align="center" style="padding:10px 28px 2px 28px;font-family:Georgia,'Times New Roman',serif;font-size:26px;color:#000000;">pending ${word}</td></tr>

      <tr><td align="center" style="padding:0 28px 14px 28px;font-family:Georgia,'Times New Roman',serif;font-size:15px;color:#8a7f6d;">${count === 1 ? "A developer wants" : "These developers want"} to connect with you</td></tr>

      <tr><td style="padding:0 28px;">
        <table width="100%" cellpadding="0" cellspacing="0">${nameLines}${moreLine}</table>
      </td></tr>

      <tr><td align="center" style="padding:18px 28px 6px 28px;">
        <a href="${siteUrl}/requests" style="display:inline-block;background:#000000;color:#fff8ee;text-decoration:none;font-family:Georgia,'Times New Roman',serif;font-size:17px;padding:12px 38px;border-radius:999px;">${buttonLabel} &rarr;</a>
      </td></tr>

      <tr><td align="center" style="padding:4px 28px 18px 28px;font-family:Georgia,'Times New Roman',serif;font-size:13px;color:#8a7f6d;">Accept or reject right from your Requests page.</td></tr>

      <tr><td align="center" style="background:#f3e9d6;padding:12px 28px;font-family:Georgia,'Times New Roman',serif;font-size:12px;color:#8a7f6d;">You get this daily digest because you have unanswered requests on DevX.</td></tr>

    </table>
  </td></tr>
</table>`;

  // hand back all three parts
  return { subject, html, text };
};

// let cronJobs.js load this function
module.exports = { buildDigestEmail };