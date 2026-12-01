import type { Metadata } from "next";
import { absoluteUrl, RSS_ALTERNATE } from "@/lib/metadata";
import { AmaForm } from "@/modules/ama/form";
import { V4Shell } from "@/modules/v4/components/shell";

export const metadata: Metadata = {
  title: "Pregúntame lo que quieras",
  description: "Envíale a Carlos Chao una pregunta anónima sobre frontend, IA o tu carrera.",
  alternates: { canonical: absoluteUrl("/ama"), types: RSS_ALTERNATE },
};

export default function AmaPage() {
  return <V4Shell><AmaForm /></V4Shell>;
}
