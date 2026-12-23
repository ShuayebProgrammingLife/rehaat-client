"use client";

import Link from "next/link";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ErrorState } from "@/components/shared/empty-state";
import { ImageUploader } from "@/components/shared/image-uploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch, useApiMutation, useApiQuery } from "@/lib/api-client";
import { formatDate } from "@/lib/format";

type SellerApplication = {
  _id: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: "pending" | "approved" | "rejected";
  rejectionReason?: string;
  reviewedAt?: string;
  createdAt: string;
};

const QUERY_KEY = ["seller-application", "me"] as const;

type FormErrors = Partial<Record<"businessName" | "businessDescription" | "nidOrDocument", string>>;

export function BecomeSellerPanel({
  title = "Become a Seller",
  description = "Apply for a verified seller account to list pre-owned goods on ReHaat.",
}: {
  title?: string;
  description?: string;
}) {
  const queryClient = useQueryClient();
  const query = useApiQuery<SellerApplication | null>(
    QUERY_KEY,
    "/api/v1/seller-applications/me",
  );

  const [reapplying, setReapplying] = useState(false);
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [documents, setDocuments] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const submitMutation = useApiMutation(
    (payload: {
      businessName: string;
      businessDescription: string;
      nidOrDocument: string;
    }) =>
      apiFetch<SellerApplication>("/api/v1/seller-applications", {
        method: "POST",
        body: payload,
      }),
    {
      onSuccess: () => {
        toast.success("Application submitted", {
          description: "An administrator will review your seller application.",
        });
        setReapplying(false);
        setBusinessName("");
        setBusinessDescription("");
        setDocuments([]);
        setErrors({});
        void queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      },
      onError: (err) => {
        toast.error(err.message || "Could not submit your application");
      },
    },
  );

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: FormErrors = {};
    const name = businessName.trim();
    const desc = businessDescription.trim();
    const docUrl = documents[0];

    if (name.length < 3 || name.length > 80) {
      nextErrors.businessName = "Business name must be between 3 and 80 characters.";
    }
    if (desc.length < 20 || desc.length > 500) {
      nextErrors.businessDescription = "Description must be between 20 and 500 characters.";
    }
    if (!docUrl) {
      nextErrors.nidOrDocument = "Please upload your NID or verification document.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    submitMutation.mutate({
      businessName: name,
      businessDescription: desc,
      nidOrDocument: docUrl,
    });
  }

  const application = query.data?.data ?? null;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title={title}
        description={description}
        actions={application ? <StatusBadge status={application.status} /> : undefined}
      />

      {query.isLoading ? (
        <div className="space-y-4 rounded-xl border bg-card p-6" role="status" aria-label="Loading application">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-10 w-32" />
        </div>
      ) : query.isError ? (
        <div className="space-y-3">
          <ErrorState
            title="Could not load application status"
            description={query.error.message}
          />
          <div className="flex justify-center">
            <Button variant="outline" onClick={() => void query.refetch()}>
              Try again
            </Button>
          </div>
        </div>
      ) : application && application.status === "pending" && !reapplying ? (
        <div className="space-y-4 rounded-xl border bg-card p-6">
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 size-6 shrink-0 text-warning" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="text-lg font-semibold">Application under review</h2>
              <p className="text-sm text-muted-foreground">
                Submitted on {formatDate(application.createdAt)}. You will be notified once an administrator reviews it.
              </p>
            </div>
          </div>
          <dl className="divide-y rounded-lg border bg-background text-sm">
            <div className="grid grid-cols-1 gap-1 p-3 sm:grid-cols-[10rem_1fr]">
              <dt className="font-medium text-muted-foreground">Business name</dt>
              <dd>{application.businessName}</dd>
            </div>
            <div className="grid grid-cols-1 gap-1 p-3 sm:grid-cols-[10rem_1fr]">
              <dt className="font-medium text-muted-foreground">Description</dt>
              <dd className="whitespace-pre-line">{application.businessDescription}</dd>
            </div>
          </dl>
        </div>
      ) : application && application.status === "approved" ? (
        <div className="space-y-4 rounded-xl border bg-card p-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-success" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="text-lg font-semibold">Your seller account is approved</h2>
              <p className="text-sm text-muted-foreground">
                You can now create listings and manage your sales from the seller dashboard.
              </p>
            </div>
          </div>
          <Button asChild>
            <Link href="/dashboard/seller">Go to Seller Dashboard</Link>
          </Button>
        </div>
      ) : application && application.status === "rejected" && !reapplying ? (
        <div className="space-y-4 rounded-xl border border-destructive/20 bg-card p-6">
          <div className="flex items-start gap-3">
            <XCircle className="mt-0.5 size-6 shrink-0 text-destructive" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="text-lg font-semibold">Application rejected</h2>
              <p className="text-sm text-muted-foreground">
                {application.rejectionReason || "Your application did not meet our verification criteria."}
              </p>
            </div>
          </div>
          <Button
            onClick={() => {
              setBusinessName(application.businessName);
              setBusinessDescription(application.businessDescription);
              setReapplying(true);
            }}
          >
            Reapply
          </Button>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-5 rounded-xl border bg-card p-6">
          <div>
            <label htmlFor="seller-business-name" className="mb-1.5 block text-sm font-medium">
              Business / Shop name
            </label>
            <Input
              id="seller-business-name"
              value={businessName}
              onChange={(e) => {
                setBusinessName(e.target.value);
                if (errors.businessName) setErrors((c) => ({ ...c, businessName: undefined }));
              }}
              placeholder="e.g. Dhaka Tech Reuse"
              aria-invalid={Boolean(errors.businessName)}
            />
            {errors.businessName && (
              <p role="alert" className="mt-1.5 text-sm text-destructive">
                {errors.businessName}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="seller-business-desc" className="mb-1.5 block text-sm font-medium">
              Business description
            </label>
            <Textarea
              id="seller-business-desc"
              rows={4}
              value={businessDescription}
              onChange={(e) => {
                setBusinessDescription(e.target.value);
                if (errors.businessDescription) {
                  setErrors((c) => ({ ...c, businessDescription: undefined }));
                }
              }}
              placeholder="Describe what types of pre-owned goods you plan to sell."
              aria-invalid={Boolean(errors.businessDescription)}
            />
            {errors.businessDescription && (
              <p role="alert" className="mt-1.5 text-sm text-destructive">
                {errors.businessDescription}
              </p>
            )}
          </div>

          <div>
            <ImageUploader
              value={documents}
              onChange={(urls) => {
                setDocuments(urls);
                if (errors.nidOrDocument) setErrors((c) => ({ ...c, nidOrDocument: undefined }));
              }}
              purpose="document"
              max={1}
              label="NID or verification document"
              description="Upload a clear JPEG, PNG or WebP photo of your NID or trade document."
              onUploadingChange={setUploading}
            />
            {errors.nidOrDocument && (
              <p role="alert" className="mt-1.5 text-sm text-destructive">
                {errors.nidOrDocument}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={submitMutation.isPending || uploading}>
              {submitMutation.isPending ? "Submitting..." : "Submit Application"}
            </Button>
            {reapplying && (
              <Button type="button" variant="outline" onClick={() => setReapplying(false)}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
