// Dates are year-month-day.

// On its own because the Admissions page shows this date too.
export const entranceExam = {
  date: "2027-03-20",
  title: "JSS1 entrance examination",
  text: "For new students joining us next school year.",
};

// Add items in any order: they are sorted, soonest first.
export const news = [
  {
    date: "2027-01-23",
    title: "Open day for parents",
    text: "Tour the school, meet our teachers and ask questions.",
  },
  {
    date: "2027-02-13",
    title: "Inter-house sports",
    text: "Families are welcome to come and support their house.",
  },
  entranceExam,
].sort((a, b) => a.date.localeCompare(b.date));
