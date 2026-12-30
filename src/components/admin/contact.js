const linkStyle = "text-brand underline underline-offset-4 hover:text-brand-dark";

// Characters such as ? and & are allowed in an email address, but would add things to the link.
export const mailto = (email, subject) =>
  `mailto:${encodeURIComponent(email).replace("%40", "@")}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;

export const EmailLink = ({ email }) => (
  <a href={mailto(email)} className={linkStyle}>
    {email}
  </a>
);

export const PhoneLink = ({ phone }) => (
  <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className={linkStyle}>
    {phone}
  </a>
);
