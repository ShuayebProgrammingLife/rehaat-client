"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { ImageUploader } from "@/components/shared/image-uploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { authClient } from "@/lib/auth-client";

type SellerSessionUser = {
  id: string;
  email: string;
  name?: string;
  phone?: string | null;
  address?: string | null;
  businessName?: string | null;
  businessDescription?: string | null;
  image?: string | null;
};

function SellerProfileForm({ user }: { user: SellerSessionUser }) {
  const router = useRouter();
  const [name, setName] = useState(user.name ?? "");
  const [businessName, setBusinessName] = useState(user.businessName ?? "");
  const [businessDescription, setBusinessDescription] = useState(user.businessDescription ?? "");
  const [phone, setPhone] = useState(user.phone ?? "");
  const [address, setAddress] = useState(user.address ?? "");
  const [images, setImages] = useState<string[]>(user.image ? [user.image] : []);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (name.trim().length < 2) {
      toast.error("Name must be at least 2 characters.");
      return;
    }

    setSaving(true);
    try {
      const { error } = await authClient.updateUser({
        name: name.trim(),
        image: images[0] ?? null,
        phone: phone.trim() || undefined,
        address: address.trim() || undefined,
        businessName: businessName.trim() || undefined,
        businessDescription: businessDescription.trim() || undefined,
      } as Parameters<typeof authClient.updateUser>[0]);
      if (error) {
        toast.error(error.message ?? "Could not update profile.");
        return;
      }
      toast.success("Seller profile updated");
      router.refresh();
    } catch {
      toast.error("Could not reach the server.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5 rounded-xl border bg-card p-6">
      <ImageUploader
        value={images}
        onChange={setImages}
        purpose="profile"
        max={1}
        label="Profile / Shop photo"
        onUploadingChange={setUploading}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="seller-profile-email" className="mb-1.5 block text-sm font-medium">
            Email address
          </label>
          <Input id="seller-profile-email" value={user.email} disabled readOnly className="bg-muted" />
        </div>
        <div>
          <label htmlFor="seller-profile-name" className="mb-1.5 block text-sm font-medium">
            Full name
          </label>
          <Input id="seller-profile-name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
      </div>

      <div>
        <label htmlFor="seller-profile-bname" className="mb-1.5 block text-sm font-medium">
          Business name
        </label>
        <Input
          id="seller-profile-bname"
          value={businessName}
          onChange={(e) => setBusinessName(e.target.value)}
        />
      </div>

      <div>
        <label htmlFor="seller-profile-bdesc" className="mb-1.5 block text-sm font-medium">
          Business description
        </label>
        <Textarea
          id="seller-profile-bdesc"
          rows={3}
          value={businessDescription}
          onChange={(e) => setBusinessDescription(e.target.value)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="seller-profile-phone" className="mb-1.5 block text-sm font-medium">
            Phone number
          </label>
          <Input id="seller-profile-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <div>
          <label htmlFor="seller-profile-address" className="mb-1.5 block text-sm font-medium">
            Address
          </label>
          <Input id="seller-profile-address" value={address} onChange={(e) => setAddress(e.target.value)} />
        </div>
      </div>

      <Button type="submit" disabled={saving || uploading}>
        {saving ? "Saving..." : "Save changes"}
      </Button>
    </form>
  );
}

export default function SellerProfilePage() {
  const { data: session, isPending } = authClient.useSession();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="Seller Profile"
        description="Manage your business details, contact info, and profile photo."
      />
      {isPending || !session?.user ? (
        <div className="space-y-4 rounded-xl border bg-card p-6">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : (
        <SellerProfileForm key={session.user.id} user={session.user as SellerSessionUser} />
      )}
    </div>
  );
}
