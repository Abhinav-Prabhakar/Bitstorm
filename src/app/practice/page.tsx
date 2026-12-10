"use client";

import { Suspense } from "react";
import { PracticeStudio } from "@/components/bitstorm/PracticeStudio";

export default function PracticePage() {
  return (
    <Suspense>
      <PracticeStudio />
    </Suspense>
  );
}
