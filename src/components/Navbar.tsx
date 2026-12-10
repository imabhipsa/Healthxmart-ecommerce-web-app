"use client";

import { Suspense } from "react";
import { NavbarContent } from "./NavbarContent";
import { LoadingSpinner } from "./ui/loading-spinner";

export function Navbar() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <NavbarContent />
    </Suspense>
  );
}
