import { Camera } from "lucide-react";
import { useMealScan } from "./useMealScan";
export function MealPhoto({
  scanState,
  setValue,
}: {
  scanState: ReturnType<typeof useMealScan>;
  setValue: (value: string) => void;
}) {
  const { img, busy, scan, status, base } = scanState;
  return (
    <>
      <label className="upload">
        {img ? <img src={img} /> : <Camera />}Ta eller velg bilde
        <input
          type="file"
          accept="image/*"
          disabled={busy}
          onChange={(e) => e.target.files?.[0] && scan(e.target.files[0])}
        />
      </label>
      <small>
        {status ||
          "Skann kcal på en etikett. Bilder av mat krever en tilgjengelig bildemodell i nettleseren."}
      </small>
      {base > 0 && (
        <label>
          Porsjon i gram
          <input
            type="number"
            min="1"
            defaultValue="100"
            onChange={(e) =>
              setValue(String(Math.round((base * +e.target.value) / 100)))
            }
          />
        </label>
      )}
    </>
  );
}
