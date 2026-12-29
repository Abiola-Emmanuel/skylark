import { school } from "@/content/school";

// Address, phone and email.
export default function SchoolDetails({ className = "", linkClassName }) {
  return (
    <address className={`not-italic ${className}`}>
      <p>{school.address}</p>
      <p>
        <a href={`tel:${school.phone.replaceAll(" ", "")}`} className={linkClassName}>
          {school.phone}
        </a>
      </p>
      <p>
        <a href={`mailto:${school.email}`} className={linkClassName}>
          {school.email}
        </a>
      </p>
    </address>
  );
}
