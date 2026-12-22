"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AvatarPicker } from "@/components/auth/avatar-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { uploadImage } from "@/lib/image-upload";

type SignupIntent = "buy" | "sell";
type RegisterErrors = Partial<Record<"name" | "email" | "password", string>>;

function RoleSelector({
  value,
  onChange,
}: {
  value: SignupIntent;
  onChange: (value: SignupIntent) => void;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">I want to</legend>
      <div className="grid grid-cols-2 gap-3">
        {(["buy", "sell"] as const).map((intent) => (
          <button
            key={intent}
            type="button"
            aria-pressed={value === intent}
            onClick={() => onChange(intent)}
            className={`rounded-lg border px-4 py-3 text-sm font-medium capitalize transition-colors ${
              value === intent
                ? "border-primary bg-primary/10 text-primary"
                : "border-input bg-background hover:bg-muted"
            }`}
          >
            {intent}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function PasswordChecklist({ password }: { password: string }) {
  const meetsLengthRequirement = password.length >= 8;

  return (
    <p
      className={`mt-2 text-xs ${meetsLengthRequirement ? "text-green-600" : "text-muted-foreground"}`}
      aria-live="polite"
    >
      {meetsLengthRequirement ? "✓" : "○"} At least 8 characters
    </p>
  );
}

function validateRegister(values: {
  name: string;
  email: string;
  password: string;
}): RegisterErrors {
  const errors: RegisterErrors = {};

  if (!values.name.trim()) errors.name = "Please enter your name";
  if (!values.email.trim()) {
    errors.email = "Please enter your email address";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Please enter a valid email address";
  }
  if (!values.password) {
    errors.password = "Please enter a password";
  } else if (values.password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  }

  return errors;
}

type Props = { initialIntent: SignupIntent; next: string };

export function RegisterForm({ initialIntent, next }: Props) {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const formRef = useRef<HTMLFormElement>(null);
  const [intent, setIntent] = useState<SignupIntent>(initialIntent);
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (session) router.replace(next);
  }, [session, next, router]);

  function update(key: keyof typeof values, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const found = validateRegister(values);
    setErrors(found);
    const first = (["name", "email", "password"] as const).find(
      (key) => found[key],
    );
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setLoading(true);
    try {
      const { error } = await authClient.signUp.email({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        signupIntent: intent,
      });

      if (error) {
        if (error.code?.includes("USER_ALREADY_EXISTS")) {
          setErrors({ email: "An account with this email already exists" });
          formRef.current
            ?.querySelector<HTMLElement>('[name="email"]')
            ?.focus();
        } else {
          setFormError(
            error.message ||
              "We could not create your account. Please try again.",
          );
        }
        return;
      }

      // The account exists and the visitor is logged in now, so the photo can be uploaded safely.
      // A failed upload must never undo the registration.
      let photoSaved = true;
      if (photo) {
        try {
          const url = await uploadImage(photo, "profile");
          const { error: updateError } = await authClient.updateUser({
            image: url,
          });
          if (updateError) photoSaved = false;
        } catch {
          photoSaved = false;
        }
      }

      if (intent === "sell") {
        toast.success("Account created", {
          description: "An administrator will review your seller application.",
        });
      } else {
        toast.success("Welcome to ReHaat!");
      }
      if (!photoSaved) {
        toast.warning("We could not save your profile photo", {
          description: "You can add it later from your profile settings.",
        });
      }
      router.replace(next);
      router.refresh();
    } catch {
      setFormError(
        "We could not reach the server. Check your connection and try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  const loginHref =
    next === "/" ? "/login" : `/login?next=${encodeURIComponent(next)}`;

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">Create your account</h1>
      <p className="mt-2 text-muted-foreground">
        Join the community in under a minute.
      </p>

      <form
        ref={formRef}
        onSubmit={onSubmit}
        noValidate
        className="mt-8 space-y-5"
      >
        {formError && (
          <div
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
          >
            {formError}
          </div>
        )}

        <RoleSelector value={intent} onChange={setIntent} />

        <AvatarPicker onChange={setPhoto} />

        <div>
          <label
            htmlFor="register-name"
            className="mb-1.5 block text-sm font-medium"
          >
            Full name
          </label>
          <Input
            id="register-name"
            name="name"
            autoComplete="name"
            value={values.name}
            onChange={(e) => update("name", e.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "register-name-error" : undefined}
            className="h-11 bg-background"
          />
          {errors.name && (
            <p
              id="register-name-error"
              role="alert"
              className="mt-1.5 text-sm text-destructive"
            >
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="mb-1.5 block text-sm font-medium"
          >
            Email address
          </label>
          <Input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={(e) => update("email", e.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "register-email-error" : undefined}
            className="h-11 bg-background"
          />
          {errors.email && (
            <p
              id="register-email-error"
              role="alert"
              className="mt-1.5 text-sm text-destructive"
            >
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-password"
            className="mb-1.5 block text-sm font-medium"
          >
            Password
          </label>
          <Input
            id="register-password"
            name="password"
            type="password"
            autoComplete="new-password"
            value={values.password}
            onChange={(e) => update("password", e.target.value)}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password ? "register-password-error" : undefined
            }
            className="h-11 bg-background"
          />
          {errors.password && (
            <p
              id="register-password-error"
              role="alert"
              className="mt-1.5 text-sm text-destructive"
            >
              {errors.password}
            </p>
          )}
          <PasswordChecklist password={values.password} />
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={loading}
          className="h-12 w-full"
        >
          {loading ? "Creating account..." : "Create account"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={loginHref}
          className="font-semibold text-primary hover:underline"
        >
          Log in
        </Link>
      </p>
    </div>
  );
}
