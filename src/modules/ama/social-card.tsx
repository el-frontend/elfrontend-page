"use client";

import { Download } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const size = 1200;

function wrap(context: CanvasRenderingContext2D, question: string, width: number) {
  const lines: string[] = [];
  let line = "";
  const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });

  for (const word of question.trim().split(/\s+/u)) {
    const candidate = line ? `${line} ${word}` : word;
    if (context.measureText(candidate).width <= width) {
      line = candidate;
      continue;
    }
    if (line) lines.push(line);
    line = "";
    for (const { segment } of segmenter.segment(word)) {
      if (line && context.measureText(line + segment).width > width) {
        lines.push(line);
        line = "";
      }
      line += segment;
    }
  }

  if (line) lines.push(line);
  return lines;
}

function drawCard(canvas: HTMLCanvasElement, question: string, display: string) {
  const context = canvas.getContext("2d");
  if (!context) return false;

  context.fillStyle = "#0c0d10";
  context.fillRect(0, 0, size, size);
  context.fillStyle = "#15171c";
  context.strokeStyle = "#2a2e37";
  context.lineWidth = 3;
  context.beginPath();
  context.roundRect(56, 56, 1088, 1088, 52);
  context.fill();
  context.stroke();

  context.textBaseline = "middle";
  context.fillStyle = "#ff6a3d";
  context.beginPath();
  context.roundRect(112, 116, 30, 30, 6);
  context.fill();
  context.font = "600 28px monospace";
  context.fillText("PREGÚNTAME", 160, 133);

  let fontSize = 80;
  let lines: string[];
  do {
    context.font = `800 ${fontSize}px ${display}`;
    lines = wrap(context, question, 976);
    if (lines.length * fontSize * 1.13 <= 774) break;
    fontSize -= 2;
  } while (fontSize >= 20);

  const lineHeight = fontSize * 1.13;
  context.fillStyle = "#f2f3f5";
  lines.forEach((line, index) => {
    context.fillText(line, 112, 592 + (index - (lines.length - 1) / 2) * lineHeight);
  });

  context.strokeStyle = "#2a2e37";
  context.beginPath();
  context.moveTo(112, 998);
  context.lineTo(1088, 998);
  context.stroke();
  context.font = `800 40px ${display}`;
  context.fillText("elfrontend", 112, 1068);
  context.font = "500 26px monospace";
  context.fillStyle = "#a2a8b3";
  context.textAlign = "right";
  context.fillText("elfrontend.com/ama", 1088, 1068);
  context.textAlign = "left";
  return true;
}

export function SocialCard({ id, question }: { id: string; question: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    let active = true;
    const display = getComputedStyle(element).fontFamily;
    void document.fonts.load(`800 80px ${display}`, question + "elfrontend")
      .catch(() => [])
      .then(() => {
        if (active) setStatus(drawCard(element, question, display) ? "ready" : "error");
      });
    return () => { active = false; };
  }, [question]);

  function download() {
    canvas.current?.toBlob((blob) => {
      if (!blob) {
        setStatus("error");
        return;
      }
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `elfrontend-ama-${id}.png`;
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, "image/png");
  }

  return (
    <section aria-label="Imagen para redes" className="grid justify-items-start gap-4">
      <canvas ref={canvas} width={size} height={size} aria-hidden className="v4-display w-full max-w-md rounded-3xl bg-(--v4-s1)" />
      <button type="button" onClick={download} disabled={status !== "ready"} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-(--v4-acc) px-5 font-semibold text-(--v4-acc-ink) disabled:opacity-60">
        <Download aria-hidden size={18} /> Descargar PNG
      </button>
      {status === "error" && <p role="status">No se pudo generar la imagen. Recarga la página para intentarlo de nuevo.</p>}
    </section>
  );
}
