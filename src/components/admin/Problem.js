// Says what failed. The words carry the meaning, the colour only helps.
export default function Problem({ children }) {
  return (
    <div role="alert" className="mt-4 rounded-control border border-alert p-4 font-medium text-alert empty:hidden">
      {children}
    </div>
  );
}
