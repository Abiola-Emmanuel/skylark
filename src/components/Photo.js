import Image from "next/image";

// Until there is a photo, leave out src and alt: a pale blue box with the label shows instead.
// className sets the size, which is the same for both.
export default function Photo({ src, alt, label, sizes, className }) {
  if (!src) {
    return (
      <p
        className={`flex items-end bg-brand-pale px-6 py-5 text-base text-brand-dark ${className}`}
      >
        Photo: {label}
      </p>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
    </div>
  );
}
