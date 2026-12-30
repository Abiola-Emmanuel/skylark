import Button from "./Button";

// Says what was saved. Stays at the bottom of the screen, so it is seen from any row.
export default function Notice({ children, onClose }) {
  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-4 z-10 flex justify-center">
      {children && (
        <div className="pointer-events-auto flex max-w-150 items-center gap-4 rounded-panel border border-ink-soft bg-white p-4 font-medium wrap-anywhere shadow-lg">
          <p>{children}</p>
          <Button onClick={onClose}>Close</Button>
        </div>
      )}
    </div>
  );
}
