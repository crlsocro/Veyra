import { useState } from "react";
import { Entry } from "../../types/entry";
import { num } from "../../utils/dates";
export function useMealScan(
  meals: Entry[],
  initialImage: string | undefined,
  setTitle: (title: string) => void,
  setValue: (value: string) => void,
) {
  const [img, setImage] = useState(initialImage),
    [status, setStatus] = useState(""),
    [base, setBase] = useState(0),
    [busy, setBusy] = useState(false);
  async function scan(file: File) {
    setBusy(true);
    setStatus("Leser bildet …");
    setBase(0);
    try {
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement("canvas"),
        ctx = canvas.getContext("2d")!;
      function draw(n: number) {
        let scale = Math.min(1, n / Math.max(bitmap.width, bitmap.height));
        canvas.width = bitmap.width * scale;
        canvas.height = bitmap.height * scale;
        ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      }
      draw(240);
      const thumbnail = canvas.toDataURL("image/jpeg", 0.7);
      setImage(thumbnail);
      const prior = meals.find((x) => x.img === thumbnail);
      if (prior) {
        setTitle(prior.title);
        setValue(String(prior.value));
        setStatus("Samme bilde som et tidligere måltid. Kontroller porsjonen.");
        return;
      }
      setValue("");
      draw(1500);
      const LM = (window as any).LanguageModel;
      const opts = {
        expectedInputs: [
          { type: "image" },
          { type: "text", languages: ["en"] },
        ],
        expectedOutputs: [{ type: "text", languages: ["en"] }],
      };
      try {
        if (LM && (await LM.availability(opts)) === "available") {
          const model = await LM.create(opts);
          try {
            let result = await model.prompt([
              {
                role: "user",
                content: [
                  { type: "image", value: bitmap },
                  {
                    type: "text",
                    value:
                      'For a plated meal estimate total calories. Return JSON only {"meal":"food name","kcal":number}. For packaging, labels or non-food use kcal 0.',
                  },
                ],
              },
            ]);
            const a = JSON.parse(result.match(/\{.*\}/s)[0]);
            if (+a.kcal > 0 && +a.kcal < 10000) {
              setTitle(String(a.meal));
              setValue(String(Math.round(+a.kcal)));
              setStatus(
                "Grovt bildeanslag. Kontroller porsjonen og kaloriene.",
              );
              return;
            }
          } finally {
            model.destroy();
          }
        }
      } catch {}
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker("eng", 1, {
        workerPath: new URL("ocr/worker.min.js", document.baseURI).href,
        corePath: new URL("ocr/tesseract-core-lstm.wasm.js", document.baseURI).href,
        langPath: new URL("ocr", document.baseURI).href,
        workerBlobURL: false,
      });
      try {
        const { data } = await worker.recognize(canvas);
        let kcal =
          data.text.match(/(\d{1,4}(?:[.,]\d+)?)\s*kcal/i)?.[1] ||
          data.text.match(/calories\s*(\d{1,4})/i)?.[1];
        if (kcal) {
          let a = Number(kcal.replace(",", "."));
          setBase(a);
          setValue(String(Math.round(a)));
          setStatus(
            "Leste " +
              num(a) +
              " kcal. Kontroller verdien. Hvis den gjelder per 100 g, angi porsjonen under.",
          );
        } else
          setStatus(
            "Fant ingen kcal-verdi. Registrer manuelt eller ta et nærbilde av næringsinnholdet.",
          );
      } finally {
        await worker.terminate();
      }
    } catch {
      setStatus(
        "Kunne ikke lese bildet. Prøv et nytt bilde eller fyll inn kalorier selv.",
      );
    } finally {
      setBusy(false);
    }
  }
  return { img, status, base, busy, scan };
}
