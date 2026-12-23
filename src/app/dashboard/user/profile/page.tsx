"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { ImageUploader } from "@/components/shared/image-uploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient } from "@/lib/auth-client";

type SessionUser = {
  id: string;
  email: string;
  name?: string;
  phone?: string | null;
  address?: string | null;
  image?: string | null;
};

function ProfileForm({ user }: { user: SessionUser }) {
  const router = useRouter();
  const [name, setName] = useState(user.name ?? "");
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
      } as Parameters<typeof authClient.updateUser>[0]);
      if (error) {
        toast.error(error.message ?? "Could not update profile.");
        return;
      }
      toast.success("Profile updated");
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
        label="Profile photo"
        description="Upload a clear JPEG, PNG or WebP photo."
        onUploadingChange={setUploading}
      />

      <div>
        <label htmlFor="profile-email" className="mb-1.5 block text-sm font-medium">
          Email address
        </label>
        <Input
          id="profile-email"
          value={user.email}
          disabled
          readOnly
          className="bg-muted"
        />
      </div>

      <div>
        <label htmlFor="profile-name" className="mb-1.5 block text-sm font-medium">
          Full name
        </label>
        <Input
          id="profile-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="profile-phone" className="mb-1.5 block text-sm font-medium">
            Phone number
          </label>
          <Input
            id="profile-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g. 01700000000"
          />
        </div>
        <div>
          <label htmlFor="profile-address" className="mb-1.5 block text-sm font-medium">
            Address
          </label>
          <Input
            id="profile-address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="City or street address"
          />
        </div>
      </div>

      <Button type="submit" disabled={saving || uploading}>
        {saving ? "Saving..." : "Save changes"}
      </Button>
    </form>
  );
}

export default function UserProfilePage() {
  const { data: session, isPending } = authClient.useSession();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="Profile Settings"
        description="Update your name, profile photo, phone number, and delivery address."
      />

      {isPending || !session?.user ? (
        <div className="space-y-4 rounded-xl border bg-card p-6">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : (
        <ProfileForm key={session.user.id} user={session.user as SessionUser} />
      )}
    </div>
  );
}
