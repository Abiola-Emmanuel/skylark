import { school } from "@/content/school";

const font = "font-family:Arial,Helvetica,sans-serif;";
const words = "The school has approved your account. You can now log in with your email and password.";
const end = `You get this email because you signed up on the ${school.name} website.`;

// Looks like the emails in supabase/email-templates. Change them together.
export const approvedEmail = (link) => ({
  subject: "Your account is approved",
  text: `Your account is approved

${words}

Log in: ${link}

${end}

${school.name}, ${school.address}
A practice project, not a real school.`,
  html: `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>Your account is approved</title>
</head>
<body style="margin:0;padding:0;background:#dfe7ff;">
<div style="display:none;max-height:0;overflow:hidden;">You can now log in.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#dfe7ff" style="background:#dfe7ff;">
<tr><td align="center" style="padding:32px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">

<tr><td bgcolor="#1d3fb5" style="background:#1d3fb5;padding:30px 32px 26px;">
<p style="margin:0;${font}font-size:58px;line-height:58px;font-weight:bold;letter-spacing:-3px;color:#ffffff;">Skylark</p>
<p style="margin:8px 0 0;${font}font-size:15px;line-height:22px;color:#dfe7ff;">Skylark College, Ikeja</p>
</td></tr>

<tr><td bgcolor="#ffffff" style="background:#ffffff;padding:40px 32px 36px;">
<h1 style="margin:0 0 18px;${font}font-size:32px;line-height:36px;font-weight:bold;letter-spacing:-1px;color:#111a3a;">Your account is approved</h1>
<p style="margin:0 0 28px;${font}font-size:17px;line-height:27px;color:#111a3a;">${words}</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="#1d3fb5" style="background:#1d3fb5;border-radius:6px;">
<a href="${link}" style="display:inline-block;padding:16px 30px;${font}font-size:17px;line-height:22px;font-weight:bold;color:#ffffff;text-decoration:none;">Log in</a>
</td></tr></table>
<p style="margin:32px 0 0;padding-top:22px;border-top:1px solid #d9dfef;${font}font-size:15px;line-height:24px;color:#4c5675;">${end}</p>
</td></tr>

<tr><td bgcolor="#12276f" style="background:#12276f;padding:22px 32px;">
<p style="margin:0;${font}font-size:13px;line-height:21px;color:#dfe7ff;">${school.address}<br>A practice project, not a real school.</p>
</td></tr>

</table>
</td></tr>
</table>
</body>
</html>`,
});
