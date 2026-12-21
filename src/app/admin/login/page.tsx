"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Lock } from "lucide-react";
import { toast } from "sonner";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { FormField, Input } from "@/components/ui/form-controls";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      toast.info("Supabase is not configured yet — opening local preview mode.");
      router.push("/admin");
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Signed in");
    router.push("/admin");
    router.refresh();
  };

  return (
    <main id="main" className="grid min-h-svh place-items-center bg-primary px-5 py-12">
      <div className="w-full max-w-md rounded-[var(--radius-media)] bg-white p-8 shadow-2xl sm:p-10">
        <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary text-accent">
          <Lock className="size-6" aria-hidden />
        </div>
        <h1 className="mt-5 text-center text-2xl">Staff Admin Login</h1>
        <p className="mt-1 text-center text-sm text-muted">Authorised school administrators and editors only.</p>

        <form onSubmit={handleLogin} className="mt-8 space-y-5">
          <FormField id="login-email" label="Email Address" required>
            <Input id="login-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@school.edu.gh" required />
          </FormField>
          <FormField id="login-password" label="Password" required>
            <Input id="login-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
          </FormField>
          <Button type="submit" variant="gold" className="w-full" disabled={loading}>
            {loading ? "Signing in…" : "Sign In"}
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-muted">
          <Link href="/" className="hover:text-primary hover:underline">← Back to public website</Link>
        </p>
      </div>
    </main>
  );
}
