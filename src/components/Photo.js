import Image from "next/image";

// className sets the size, crop sets which part shows and how it moves.
// Other props, like sizes and preload, go to the image.
export default function Photo({ className, crop = "", alt, ...image }) {
  return (
    <div className={`photo-frame relative overflow-clip ${className}`}>
      <Image {...image} alt={alt} fill className={`object-cover ${crop}`} />
    </div>
  );
}
