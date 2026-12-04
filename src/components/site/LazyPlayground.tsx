"use client";

import dynamic from "next/dynamic";

export const Playground = dynamic(() =>
  import("../playground/Playground").then((mod) => mod.Playground),
);
export const TryIt = dynamic(() => import("../playground/Playground").then((mod) => mod.TryIt));
