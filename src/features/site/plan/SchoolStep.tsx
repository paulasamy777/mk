"use client";

import { useState, type FormEvent } from "react";
import { Input } from "@/components/ui/Input";
import { schoolStepSchema, validate, type FieldErrors } from "./plan";
import { usePlanStore } from "./planStore";
import { StepActions } from "./StepCard";

/** Step 1: the school (WEB-100). */
export function SchoolStep() {
  const draft = usePlanStore((s) => s.draft);
  const update = usePlanStore((s) => s.update);
  const next = usePlanStore((s) => s.next);
  const [errors, setErrors] = useState<FieldErrors>({});

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const found = validate(schoolStepSchema, draft);
    setErrors(found);
    if (Object.keys(found).length === 0) next();
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <Input
        label="School name"
        name="schoolName"
        autoComplete="organization"
        value={draft.schoolName}
        onChange={(e) => update({ schoolName: e.target.value })}
        error={errors.schoolName}
        required
      />
      <Input
        label="Area (optional)"
        name="schoolArea"
        placeholder="For example New Cairo"
        value={draft.schoolArea}
        onChange={(e) => update({ schoolArea: e.target.value })}
        error={errors.schoolArea}
      />
      <StepActions />
    </form>
  );
}
