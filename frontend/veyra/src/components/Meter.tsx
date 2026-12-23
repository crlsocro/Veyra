export function Meter({ v, max }: { v: number; max: number }) {
  return (
    <div className="meter">
      <div style={{ width: Math.min(100, (100 * v) / max) + "%" }} />
    </div>
  );
}
