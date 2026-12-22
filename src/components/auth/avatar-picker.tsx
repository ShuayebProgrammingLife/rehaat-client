"use client";

import { useEffect, useRef, useState } from "react";
import { Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { validateImageFile } from "@/lib/image-upload";

// Lets a visitor pick a profile photo. The upload itself happens after the account exists.
export function AvatarPicker({
  onChange,
}: {
  onChange: (file: File | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Free the temporary preview URL when the form goes away.
  useEffect(
    () => () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    },
    [],
  );

  function select(file: File | null) {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = file ? URL.createObjectURL(file) : null;
    setPreview(previewRef.current);
    onChange(file);
  }

  function onPick(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const problem = validateImageFile(file);
    if (problem) {
      setError(problem);
      select(null);
      event.target.value = "";
      return;
    }
    setError(null);
    select(file);
  }

  function remove() {
    setError(null);
    select(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div>
      <div className="flex items-center gap-4">
        <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent text-primary">
          {preview ? (
            // A temporary blob: URL cannot go through next/image, so a plain img is correct here.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={preview}
              alt="Your selected profile photo"
              className="size-full object-cover"
            />
          ) : (
            <Camera className="size-6" aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0">
          <label htmlFor="register-photo" className="block text-sm font-medium">
            Profile photo (optional)
          </label>
          <p className="text-xs text-muted-foreground">
            JPEG, PNG or WebP. We resize it for you.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => inputRef.current?.click()}
            >
              {preview ? "Change photo" : "Choose photo"}
            </Button>
            {preview && (
              <Button type="button" variant="ghost" size="sm" onClick={remove}>
                Remove
              </Button>
            )}
          </div>
        </div>
      </div>
      <input
        ref={inputRef}
        id="register-photo"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={onPick}
        className="sr-only"
      />
      {error && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
