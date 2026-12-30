// The WAEC scale, from the top. from is the lowest total for that letter.
const letters = [
  { from: 75, letter: "A1", word: "Excellent" },
  { from: 70, letter: "B2", word: "Very good" },
  { from: 65, letter: "B3", word: "Good" },
  { from: 60, letter: "C4", word: "Credit" },
  { from: 55, letter: "C5", word: "Credit" },
  { from: 50, letter: "C6", word: "Credit" },
  { from: 45, letter: "D7", word: "Pass" },
  { from: 40, letter: "E8", word: "Pass" },
  { from: 0, letter: "F9", word: "Fail" },
];

export const letterGrade = (total) => letters.find(({ from }) => total >= from);

// To one decimal.
export const average = (totals) =>
  Math.round((totals.reduce((sum, total) => sum + total, 0) / totals.length) * 10) / 10;

// "Mrs Ngozi Okafor" is greeted as Ngozi.
export function firstName(fullName) {
  const words = fullName.split(" ").filter(Boolean);
  const isTitle = /^(mr|mrs|ms|miss|dr|prof|chief|rev|sir|madam|alhaji|alhaja|engr|barr)\.?$/i;
  return words.find((word) => !isTitle.test(word)) ?? "";
}

// The terms a teacher can look at, newest first. Six years is one student's whole time at school.
export function termsUpTo({ school_year, term }) {
  const start = Number(school_year.slice(0, 4));
  return [0, 1, 2, 3, 4, 5].flatMap((back) =>
    [3, 2, 1]
      .filter((number) => back > 0 || number <= term)
      .map((number) => ({ school_year: `${start - back}/${start - back + 1}`, term: number })),
  );
}
