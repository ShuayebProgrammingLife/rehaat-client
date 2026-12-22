"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ImagePlus, Loader2, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  uploadImage,
  validateImageFile,
  type UploadPurpose,
} from "@/lib/image-upload";

type UploadItem = {
  id: string;
  file: File;
  preview: string;
  status: "uploading" | "error";
  error?: string;
};

type Props = {
  value: string[];
  onChange: (urls: string[]) => void;
  purpose?: UploadPurpose;
  max?: number;
  label?: string;
  description?: string;
  disabled?: boolean;
  id?: string;
  onUploadingChange?: (uploading: boolean) => void;
};

let nextItemId = 0;

export function ImageUploader({
  value,
  onChange,
  purpose = "listing",
  max = 1,
  label,
  description,
  disabled = false,
  id,
  onUploadingChange,
}: Props) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const inputRef = useRef<HTMLInputElement>(null);
  const valueRef = useRef(value);
  const mountedRef = useRef(true);
  const itemsRef = useRef<UploadItem[]>([]);

  const [items, setItems] = useState<UploadItem[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const uploadingCount = items.filter(
    (item) => item.status === "uploading",
  ).length;

  useEffect(() => {
    onUploadingChange?.(uploadingCount > 0);
  }, [uploadingCount, onUploadingChange]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      for (const item of itemsRef.current) {
        URL.revokeObjectURL(item.preview);
      }
    };
  }, []);

  const isSingle = max === 1;
  const remaining = Math.max(0, max - value.length - items.length);
  const canPick = !disabled && (isSingle ? value.length === 0 && items.length === 0 : remaining > 0);

  async function runUpload(item: UploadItem) {
    try {
      const url = await uploadImage(item.file, purpose);
      if (!mountedRef.current) return;

      URL.revokeObjectURL(item.preview);
      setItems((current) => current.filter((entry) => entry.id !== item.id));

      const next = isSingle ? [url] : [...valueRef.current, url].slice(0, max);
      valueRef.current = next;
      onChange(next);
    } catch (err) {
      if (!mountedRef.current) return;
      const message =
        err instanceof Error
          ? err.message
          : "The upload failed. Please try again.";
      setItems((current) =>
        current.map((entry) =>
          entry.id === item.id
            ? { ...entry, status: "error", error: message }
            : entry,
        ),
      );
    }
  }

  function onPick(event: React.ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (picked.length === 0) return;

    const slots = Math.max(0, max - valueRef.current.length - itemsRef.current.length);
    if (slots === 0) {
      setNotice(`You can upload up to ${max} ${max === 1 ? "image" : "images"}.`);
      return;
    }

    const errors: string[] = [];
    const accepted: UploadItem[] = [];

    for (const file of picked) {
      if (accepted.length >= slots) {
        errors.push(`Only ${max} ${max === 1 ? "image is" : "images are"} allowed.`);
        break;
      }
      const problem = validateImageFile(file);
      if (problem) {
        errors.push(`${file.name}: ${problem}`);
        continue;
      }
      accepted.push({
        id: `upload-${++nextItemId}`,
        file,
        preview: URL.createObjectURL(file),
        status: "uploading",
      });
    }

    setNotice(errors.length > 0 ? errors.join(" ") : null);
    if (accepted.length === 0) return;

    setItems((current) => [...current, ...accepted]);
    for (const item of accepted) {
      void runUpload(item);
    }
  }

  function removeUploaded(index: number) {
    setNotice(null);
    const next = valueRef.current.filter((_, i) => i !== index);
    valueRef.current = next;
    onChange(next);
  }

  function removePending(itemId: string) {
    setNotice(null);
    setItems((current) => {
      const target = current.find((entry) => entry.id === itemId);
      if (target) URL.revokeObjectURL(target.preview);
      return current.filter((entry) => entry.id !== itemId);
    });
  }

  function retryUpload(itemId: string) {
    const target = itemsRef.current.find((entry) => entry.id === itemId);
    if (!target) return;
    const retried: UploadItem = { ...target, status: "uploading", error: undefined };
    setItems((current) =>
      current.map((entry) => (entry.id === itemId ? retried : entry)),
    );
    void runUpload(retried);
  }

  const defaultLabel =
    label ?? (isSingle ? "Upload image" : `Upload images (up to ${max})`);
  const defaultDescription =
    description ?? "JPEG, PNG or WebP. Large photos are resized automatically.";

  return (
    <div className="space-y-3">
      <div>
        <label htmlFor={inputId} className="block text-sm font-medium">
          {defaultLabel}
        </label>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {defaultDescription}
        </p>
      </div>

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple={!isSingle}
        disabled={disabled}
        onChange={onPick}
        className="sr-only"
      />

      <div
        className={
          isSingle
            ? "grid max-w-xs grid-cols-1 gap-3"
            : "grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4"
        }
      >
        {value.map((url, index) => (
          <div
            key={`${url}-${index}`}
            className="group relative aspect-[4/3] overflow-hidden rounded-xl border bg-muted"
          >
            {/* Plain img handles uploaded remote URLs without coupling to next/image domain config. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={url}
              alt={`Uploaded image ${index + 1}`}
              className="size-full object-cover"
            />
            {!disabled && (
              <button
                type="button"
                onClick={() => removeUploaded(index)}
                aria-label={`Remove image ${index + 1}`}
                className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-foreground/80 text-background transition hover:bg-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
          </div>
        ))}

        {items.map((item) => (
          <div
            key={item.id}
            className="relative aspect-[4/3] overflow-hidden rounded-xl border bg-muted"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.preview}
              alt={item.file.name}
              className="size-full object-cover opacity-70"
            />
            {item.status === "uploading" ? (
              <div
                role="status"
                aria-label={`Uploading ${item.file.name}`}
                className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-background/60 p-2 text-center text-xs font-medium text-foreground"
              >
                <Loader2
                  className="size-5 animate-spin text-primary"
                  aria-hidden="true"
                />
                <span>Uploading...</span>
              </div>
            ) : (
              <div
                role="alert"
                className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-destructive/85 p-2 text-center text-xs text-destructive-foreground"
              >
                <p className="line-clamp-2 font-medium">{item.error}</p>
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => retryUpload(item.id)}
                    className="h-7 gap-1 px-2 text-xs"
                  >
                    <RotateCcw className="size-3" aria-hidden="true" />
                    Retry
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => removePending(item.id)}
                    aria-label={`Remove failed upload ${item.file.name}`}
                    className="h-7 bg-background/90 px-2 text-xs text-foreground"
                  >
                    Remove
                  </Button>
                </div>
              </div>
            )}
          </div>
        ))}

        {canPick && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-input bg-card p-3 text-center text-sm text-muted-foreground transition hover:border-primary hover:bg-accent/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ImagePlus className="size-6" aria-hidden="true" />
            <span className="font-medium">
              {isSingle ? "Choose image" : "Add image"}
            </span>
            {!isSingle && (
              <span className="text-xs">
                {remaining} of {max} left
              </span>
            )}
          </button>
        )}
      </div>

      {notice && (
        <p role="alert" className="text-sm text-destructive">
          {notice}
        </p>
      )}
    </div>
  );
}
