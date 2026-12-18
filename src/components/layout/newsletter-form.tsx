"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function NewsletterForm() {
  const [email, setEmail] = useState("");

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      toast.error("Please enter a valid email address");
      return;
    }
    toast.success("Thanks for subscribing to ReHaat updates!");
    setEmail("");
  }

  return (
    <form
      onSubmit={onSubmit}
      className="flex items-center gap-2 pt-1"
      noValidate
    >
      <label className="flex-1">
        <span className="sr-only">Email address for newsletter</span>
        <Input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          className="h-11 bg-background"
        />
      </label>
      <Button type="submit" className="h-11 shrink-0">
        Subscribe
      </Button>
    </form>
  );
}
