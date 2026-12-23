export function Meter({ v, max }: { v: number; max: number }) {
  return (
    <div className="meter">
      <div
        style={{ width: (max > 0 ? Math.min(100, (100 * v) / max) : 0) + "%" }}
      />
    </div>
  );
}
