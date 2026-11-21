"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";

export default function Counter({ label }: { label: string }) {
  const [count, setCount] = useState(0);

  return (
    <Button type="button" variant="outline" onClick={() => setCount((current) => current + 1)}>
      {label} ({count})
    </Button>
  );
}
