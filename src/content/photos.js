// Stand-ins from unsplash.com (free licence), not photos of the school. To change one,
// add a file with a new name to public/photos (images are cached by name), then change
// src and alt here. Sources are in design/photo-sources.md.
export const photos = {
  hero: { src: "/photos/student-writing.jpg", alt: "A smiling student in uniform writing at his desk" },
  students: { src: "/photos/students-on-field.jpg", alt: "Four students in uniform on the school field" },
  classroom: { src: "/photos/teacher-at-board.jpg", alt: "A teacher explaining a lesson at the whiteboard" },
  science: { src: "/photos/microscope.jpg", alt: "A woman in a lab coat looking through a microscope" },
  library: { src: "/photos/reading-in-library.jpg", alt: "A young man reading between library shelves" },
  sports: { src: "/photos/netball.jpg", alt: "Two teams playing netball on an outdoor court" },
  assembly: { src: "/photos/students-gathered.jpg", alt: "Students in uniform gathered outdoors" },
  art: { src: "/photos/painting.jpg", alt: "Hands painting at a table with brushes and a palette" },
  football: { src: "/photos/ball-and-goal.jpg", alt: "A football beside a goal, seen through the net" },
};

// AI-made pictures for the Home page, not real students. Kept apart from the list above,
// because the Gallery page shows everything in that one.
export const homePhotos = {
  hero: { src: "/photos/hero-students.jpg", alt: "Four students in royal blue blazers laughing together on the school lawn" },
  // The same students with no background. It lies over the hero photo, so it needs no alt text.
  heroCutout: { src: "/photos/hero-students-cutout.webp", alt: "" },
  library: { src: "/photos/library-reading.jpg", alt: "A student in a royal blue blazer reading at a table in the library" },
  art: { src: "/photos/art-studio.jpg", alt: "A student in an apron painting on a canvas in the art studio" },
  basketball: { src: "/photos/basketball.jpg", alt: "Students in blue kits playing basketball on the school court" },
  classroom: { src: "/photos/classroom-smile.jpg", alt: "A student smiling at her desk in a bright classroom" },
};
