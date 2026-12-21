"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import type { Job } from "@/content/jobs";
import { CareerForm } from "./CareerForm";

function Inner({ roles }: { roles: Pick<Job, "id" | "title">[] }) {
  const role = useSearchParams().get("role") ?? undefined;
  return <CareerForm roles={roles} defaultRole={role} key={role} />;
}
/** Reads ?role=<id> so "Apply" links pre-select the role. */
export function CareerFormSection({ roles }: { roles: Pick<Job, "id" | "title">[] }) {
  return <Suspense fallback={<CareerForm roles={roles} />}><Inner roles={roles} /></Suspense>;
}
