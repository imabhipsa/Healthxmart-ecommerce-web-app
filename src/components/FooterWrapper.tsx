"use client";

import { Suspense } from "react";
import { Footer } from "./Footer";
import { LoadingSpinner } from "./ui/loading-spinner";

export function FooterWrapper() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Footer />
    </Suspense>
  );
}
