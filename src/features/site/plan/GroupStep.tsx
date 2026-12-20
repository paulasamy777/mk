"use client";

import { useState, type FormEvent } from "react";
import { ChoicePills, NumberStepper } from "./fields";
import {
  GRADE_OPTIONS,
  groupStepSchema,
  STUDENTS_MAX,
  STUDENTS_MIN,
  TEACHERS_MAX,
  validate,
  type FieldErrors,
} from "./plan";
import { usePlanStore } from "./planStore";
import { StepActions } from "./StepCard";

const gradeOptions = GRADE_OPTIONS.map((g) => ({ value: g, label: g }));

/** Step 3: group size (26-Plan-a-Trip-Group-Size.jpg). The estimate updates live as numbers change. */
export function GroupStep() {
  const draft = usePlanStore((s) => s.draft);
  const update = usePlanStore((s) => s.update);
  const next = usePlanStore((s) => s.next);
  const back = usePlanStore((s) => s.back);
  const [errors, setErrors] = useState<FieldErrors>({});

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const found = validate(groupStepSchema, draft);
    setErrors(found);
    if (Object.keys(found).length === 0) next();
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-8">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <NumberStepper
          label="Students"
          value={draft.students}
          min={STUDENTS_MIN}
          max={STUDENTS_MAX}
          onChange={(students) => update({ students })}
          error={errors.students}
        />
        <NumberStepper
          label="Teachers"
          hint="About 1 for every 10"
          value={draft.teachers}
          min={0}
          max={TEACHERS_MAX}
          onChange={(teachers) => update({ teachers })}
          error={errors.teachers}
        />
      </div>

      <ChoicePills
        legend="Grades"
        name="grade"
        options={gradeOptions}
        value={draft.grade}
        onChange={(grade) => update({ grade })}
        error={errors.grade}
      />

      <StepActions onBack={back} />
    </form>
  );
}
