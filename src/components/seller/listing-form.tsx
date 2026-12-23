"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ImageUploader } from "@/components/shared/image-uploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { CategoryData, Condition } from "@/lib/api";
import { apiFetch, useApiQuery } from "@/lib/api-client";
import { CONDITION_LABELS } from "@/lib/format";
import { CONDITION_VALUES } from "@/lib/listing-query";

export type ListingFormInitial = {
  _id: string;
  title: string;
  description: string;
  price: number;
  categoryId: string;
  condition: Condition;
  location: string;
  images: string[];
  status: string;
};

type FormErrors = Partial<
  Record<"title" | "description" | "price" | "categoryId" | "location" | "images", string>
>;

export function ListingForm({ initial }: { initial?: ListingFormInitial }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isEdit = Boolean(initial);

  const categoriesQuery = useApiQuery<CategoryData[]>(
    ["categories", "public"],
    "/api/v1/categories",
  );
  const categories = categoriesQuery.data?.data ?? [];

  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [price, setPrice] = useState(initial ? String(initial.price) : "");
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? "");
  const [condition, setCondition] = useState<Condition>(initial?.condition ?? "used");
  const [location, setLocation] = useState(initial?.location ?? "");
  const [images, setImages] = useState<string[]>(initial?.images ?? []);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: FormErrors = {};
    const t = title.trim();
    const d = description.trim();
    const loc = location.trim();
    const parsedPrice = Number(price);

    if (t.length < 5 || t.length > 120) nextErrors.title = "Title must be 5 to 120 characters.";
    if (d.length < 20 || d.length > 2000) {
      nextErrors.description = "Description must be 20 to 2000 characters.";
    }
    if (!Number.isInteger(parsedPrice) || parsedPrice <= 0 || parsedPrice > 100_000_000) {
      nextErrors.price = "Enter a valid positive whole-number price in BDT.";
    }
    if (!categoryId) nextErrors.categoryId = "Select a category.";
    if (loc.length < 2 || loc.length > 80) nextErrors.location = "Location must be 2 to 80 characters.";
    if (images.length < 1 || images.length > 6) {
      nextErrors.images = "Upload between 1 and 6 images.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const payload = {
      title: t,
      description: d,
      price: parsedPrice,
      categoryId,
      condition,
      location: loc,
      images,
    };

    setSubmitting(true);
    try {
      if (isEdit && initial) {
        await apiFetch(`/api/v1/seller/listings/${encodeURIComponent(initial._id)}`, {
          method: "PATCH",
          body: payload,
        });
        toast.success("Listing updated and sent for administrator review");
      } else {
        await apiFetch("/api/v1/seller/listings", {
          method: "POST",
          body: payload,
        });
        toast.success("Listing submitted", {
          description: "Your listing is pending administrator approval.",
        });
      }
      void queryClient.invalidateQueries({ queryKey: ["seller-listings"] });
      router.push("/dashboard/seller/listings");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save listing");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5 rounded-xl border bg-card p-6">
      {isEdit && initial?.status === "approved" && (
        <div className="rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm text-warning">
          Saving changes will send this approved listing back to pending review before it is visible again.
        </div>
      )}

      <div>
        <label htmlFor="listing-title" className="mb-1.5 block text-sm font-medium">
          Title
        </label>
        <Input
          id="listing-title"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errors.title) setErrors((c) => ({ ...c, title: undefined }));
          }}
          placeholder="e.g. iPhone 12 128GB Good Condition"
          aria-invalid={Boolean(errors.title)}
        />
        {errors.title && <p role="alert" className="mt-1 text-sm text-destructive">{errors.title}</p>}
      </div>

      <div>
        <label htmlFor="listing-description" className="mb-1.5 block text-sm font-medium">
          Description
        </label>
        <Textarea
          id="listing-description"
          rows={5}
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            if (errors.description) setErrors((c) => ({ ...c, description: undefined }));
          }}
          placeholder="Include condition details, accessories, and age (20-2000 characters)."
          aria-invalid={Boolean(errors.description)}
        />
        {errors.description && (
          <p role="alert" className="mt-1 text-sm text-destructive">{errors.description}</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="listing-category" className="mb-1.5 block text-sm font-medium">
            Category
          </label>
          <select
            id="listing-category"
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              if (errors.categoryId) setErrors((c) => ({ ...c, categoryId: undefined }));
            }}
            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
          >
            <option value="">Choose a category</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
          {errors.categoryId && (
            <p role="alert" className="mt-1 text-sm text-destructive">{errors.categoryId}</p>
          )}
        </div>

        <div>
          <label htmlFor="listing-condition" className="mb-1.5 block text-sm font-medium">
            Condition
          </label>
          <select
            id="listing-condition"
            value={condition}
            onChange={(e) => setCondition(e.target.value as Condition)}
            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
          >
            {CONDITION_VALUES.map((c) => (
              <option key={c} value={c}>
                {CONDITION_LABELS[c]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="listing-price" className="mb-1.5 block text-sm font-medium">
            Price (BDT)
          </label>
          <Input
            id="listing-price"
            type="number"
            min={1}
            step={1}
            value={price}
            onChange={(e) => {
              setPrice(e.target.value);
              if (errors.price) setErrors((c) => ({ ...c, price: undefined }));
            }}
            aria-invalid={Boolean(errors.price)}
          />
          {errors.price && <p role="alert" className="mt-1 text-sm text-destructive">{errors.price}</p>}
        </div>

        <div>
          <label htmlFor="listing-location" className="mb-1.5 block text-sm font-medium">
            Location
          </label>
          <Input
            id="listing-location"
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              if (errors.location) setErrors((c) => ({ ...c, location: undefined }));
            }}
            placeholder="e.g. Dhaka"
            aria-invalid={Boolean(errors.location)}
          />
          {errors.location && (
            <p role="alert" className="mt-1 text-sm text-destructive">{errors.location}</p>
          )}
        </div>
      </div>

      <div>
        <ImageUploader
          value={images}
          onChange={(urls) => {
            setImages(urls);
            if (errors.images) setErrors((c) => ({ ...c, images: undefined }));
          }}
          purpose="listing"
          max={6}
          label="Product photos (1 to 6)"
          onUploadingChange={setUploading}
        />
        {errors.images && <p role="alert" className="mt-1 text-sm text-destructive">{errors.images}</p>}
      </div>

      <Button type="submit" disabled={submitting || uploading}>
        {submitting
          ? isEdit
            ? "Saving..."
            : "Submitting..."
          : isEdit
            ? "Save changes"
            : "Submit for approval"}
      </Button>
    </form>
  );
}
