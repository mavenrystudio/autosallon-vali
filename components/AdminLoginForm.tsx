'use client';

import { useState, type FormEvent } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError('');
    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });
      if (!result || result.error) {
        setError('Emaili ose fjalëkalimi nuk është i saktë.');
        return;
      }
      router.replace('/admin');
      router.refresh();
    } catch {
      setError('Hyrja dështoi. Provoni përsëri më vonë.');
    } finally {
      setPending(false);
    }
  }

  const field =
    'mt-2 w-full border border-ivory/15 bg-ink px-4 py-3 text-base text-ivory focus:border-champagne';

  return (
    <form onSubmit={submit} className="mt-8 space-y-5">
      <div>
        <label htmlFor="admin-email" className="eyebrow">Email</label>
        <input
          id="admin-email"
          type="email"
          autoComplete="username"
          required
          maxLength={254}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={field}
        />
      </div>
      <div>
        <label htmlFor="admin-password" className="eyebrow">Fjalëkalimi</label>
        <input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={200}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className={field}
        />
      </div>
      {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full bg-ivory px-6 py-3 text-xs tracking-[0.2em] uppercase text-ink transition-colors hover:bg-champagne disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? 'Duke hyrë…' : 'Hyr'}
      </button>
    </form>
  );
}
