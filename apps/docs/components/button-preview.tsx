"use client";

import { Button } from "@goodlam/react/button";

export function ButtonPreview() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="secondary">Cancel</Button>
      <Button variant="primary">Save changes</Button>
    </div>
  );
}
