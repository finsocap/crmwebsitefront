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
        <div className="mb-6">
          <img src="https://www.finsocap.com/images/Finsocap_logo.png" alt="Finsocap" className="h-8 w-auto object-contain mb-3" />
          <h1 className="text-base font-semibold text-zinc-950 tracking-tight">Sign in to CMS</h1>
          <p className="text-xs text-zinc-500">crm.finsocap.com</p>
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
