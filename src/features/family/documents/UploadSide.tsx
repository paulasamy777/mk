"use client";

import { Check, FileText, ImageUp } from "lucide-react";
import Image from "next/image";
import { useId, useMemo, useRef, useState, type DragEvent } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { DOCUMENT_ACCEPT, documentFileError } from "@/lib/validation/document";
import type { DocumentSide, IdType } from "@/types";

const SAMPLES: Record<DocumentSide, { src: string; alt: string }> = {
  front: { src: "/images/01-Egyptian-ID-Sample-Front.jpg", alt: "Sample of the front of an Egyptian National ID" },
  back: { src: "/images/02-Egyptian-ID-Sample-Back.jpg", alt: "Sample of the back of an Egyptian National ID" },
};

/** WEB-90: three tips for the photo. */
const TIPS = ["All four corners in the frame", "Flat on a table, in daylight", "No glare on the name and number"];

/**
 * One object URL per chosen file. Kept for the page's life on purpose: revoking in an effect cleanup breaks
 * the preview under React strict mode (effects re-run on the same memoised URL). A few photos at most.
 */
const previewUrls = new WeakMap<File, string>();
function previewUrl(file: File): string {
  let url = previewUrls.get(file);
  if (!url) {
    url = URL.createObjectURL(file);
    previewUrls.set(file, url);
  }
  return url;
}

/** Preview of a chosen file: the image itself, or a file card for PDFs. */
export function FilePreview({ file, className }: { file: File; className?: string }) {
  // An image is an image/* type, or a .jpg/.png whose type the browser didn't report.
  const isImage = file.type.startsWith("image/") || /\.(jpe?g|png)$/i.test(file.name);
  const url = useMemo(() => (isImage ? previewUrl(file) : null), [file, isImage]);
  if (url) {
    // Local blob previews can't go through the image optimizer.
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={url} alt={`Preview of ${file.name}`} className={cn("w-full rounded-xl object-contain", className)} />
    );
  }
  return (
    <div className={cn("flex items-center gap-3 rounded-xl bg-surface-2 p-4", className)}>
      <FileText aria-hidden="true" className="size-8 shrink-0 text-muted" />
      <span className="min-w-0 text-sm break-all">{file.name}</span>
    </div>
  );
}

interface UploadSideProps {
  side: DocumentSide;
  idType: IdType;
  file: File | null;
  onFile: (file: File | null) => void;
}

/** One side of the document: sample, drop zone / picker with client-side checks, tips, preview. */
export function UploadSide({ side, idType, file, onFile }: UploadSideProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  function take(candidate: File | undefined) {
    if (!candidate) return;
    const problem = documentFileError(candidate);
    setError(problem);
    if (!problem) onFile(candidate);
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    take(event.dataTransfer.files[0]);
  }

  const sample = idType === "national_id" ? SAMPLES[side] : null;

  return (
    <div className="flex flex-col gap-5">
      {sample ? (
        <figure className="flex flex-col gap-2 sm:max-w-sm">
          <Image
            src={sample.src}
            alt={sample.alt}
            width={640}
            height={404}
            className="w-full rounded-xl border border-line"
          />
          <figcaption className="text-sm text-muted">Example. Yours should look like this.</figcaption>
        </figure>
      ) : null}

      {file ? (
        <div className="flex flex-col gap-3 rounded-card border border-line bg-surface-1 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-sm font-semibold text-success">
              <Check aria-hidden="true" className="size-4" />
              Added
            </p>
            <Button variant="ghost" size="sm" onClick={() => inputRef.current?.click()}>
              Retake
            </Button>
          </div>
          <FilePreview file={file} className="max-h-80" />
        </div>
      ) : (
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={cn(
            "flex flex-col items-center gap-3 rounded-card border border-dashed px-4 py-10 text-center",
            dragging ? "border-yellow bg-yellow/5" : error ? "border-error" : "border-line bg-surface-1",
          )}
        >
          <ImageUp aria-hidden="true" className="size-10 text-muted" />
          <p className="font-semibold">Take a photo or drop it here</p>
          <p className="text-sm text-muted">JPG, PNG or PDF · up to 10 MB</p>
          <Button variant="secondary" onClick={() => inputRef.current?.click()}>
            Choose a photo
          </Button>
        </div>
      )}
      <label htmlFor={inputId} className="sr-only">
        {side === "front" ? "Photo of the front" : "Photo of the back"}
      </label>
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={DOCUMENT_ACCEPT}
        capture="environment"
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => {
          take(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      {error ? (
        <p role="alert" className="text-sm text-error">
          {error}
        </p>
      ) : null}

      <ul className="flex flex-col gap-2 text-sm">
        {TIPS.map((tip) => (
          <li key={tip} className="flex items-center gap-2">
            <Check aria-hidden="true" className="size-4 shrink-0 text-success" />
            {tip}
          </li>
        ))}
      </ul>
    </div>
  );
}
