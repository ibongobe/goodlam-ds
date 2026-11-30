"use client";

import { Button } from "@goodlam/react/button";

export function ButtonPreview() {
  return (
    <div className="flex flex-wrap gap-3">
      <Button>Primary (placeholder)</Button>
      <Button variant="secondary">Secondary (placeholder)</Button>
      <Button variant="ghost">Ghost (placeholder)</Button>
    </div>
  );
}
