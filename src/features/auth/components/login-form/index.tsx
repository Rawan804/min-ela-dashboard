import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { Button } from "@/shared/components/Button";
import { Input } from "@/shared/components/Input";
import { Label } from "@/shared/components/Label";

export function LoginForm({ onSuccess }: { onSuccess: () => void }) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError("");
    try { await login({ email, password }); onSuccess(); }
    catch (err) { setError((err as Error).message); }
    finally { setLoading(false); }
  };

  return (
    <form onSubmit={submit} className="space-y-9">
      <div className="space-y-2">
        <Label htmlFor="email">البريد الإلكتروني</Label>
        <Input id="email" type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="pw">كلمة المرور</Label>
        <Input id="pw" type="password" dir="ltr" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
<div className="flex justify-center pt-2">
<div className="flex justify-center pt-2">
  <Button className="w-fit px-10" disabled={loading}>
    {loading ? "جارٍ الدخول..." : "تسجيل الدخول"}
  </Button>
</div>
</div>
    </form>
  );
}
