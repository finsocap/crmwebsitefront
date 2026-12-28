import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button, Input, ErrorBanner, Card } from '../components/UI';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      await login(email, password);
      nav('/admin/home', { replace: true });
    } catch (e) {
      setErr(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 p-4">
      <Card className="w-full max-w-sm p-7">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-8 h-8 rounded-lg bg-zinc-950 text-white font-semibold flex items-center justify-center text-sm">F</div>
          <div>
            <h1 className="text-base font-semibold text-zinc-950 tracking-tight">Finsocap CMS</h1>
            <p className="text-xs text-zinc-500">Sign in to crm.finsocap.com</p>
          </div>
        </div>
        <ErrorBanner error={err} />
        <form onSubmit={onSubmit} className="space-y-4">
          <Input label="Work email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@finsocap.com" />
          <Input label="Password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••••••" />
          <Button type="submit" loading={busy} className="w-full" size="lg">Sign in</Button>
        </form>
        <p className="text-[11px] text-zinc-400 mt-5 text-center">
          30 min idle · 8h absolute session limit
        </p>
      </Card>
    </div>
  );
}
