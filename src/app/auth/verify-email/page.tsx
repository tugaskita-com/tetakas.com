'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Alert, AlertDescription } from '@/components/ui/Alert';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const token = searchParams.get('token');

    if (!token) {
      setStatus('error');
      setMessage('Token verifikasi tidak valid');
      return;
    }

    // Verify email
    fetch('/api/auth/verify-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setStatus('success');
          setMessage(data.message);
          // Redirect to home after 3 seconds
          setTimeout(() => router.push('/'), 3000);
        } else {
          setStatus('error');
          setMessage(data.error);
        }
      })
      .catch(() => {
        setStatus('error');
        setMessage('Terjadi kesalahan saat verifikasi email');
      });
  }, [searchParams, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            {status === 'loading' && <Loader2 className="w-16 h-16 text-blue-600 animate-spin" />}
            {status === 'success' && <CheckCircle2 className="w-16 h-16 text-green-600" />}
            {status === 'error' && <XCircle className="w-16 h-16 text-red-600" />}
          </div>
          <CardTitle className="text-2xl">
            {status === 'loading' && 'Memverifikasi Email...'}
            {status === 'success' && 'Email Terverifikasi!'}
            {status === 'error' && 'Verifikasi Gagal'}
          </CardTitle>
          <CardDescription>
            {status === 'loading' && 'Mohon tunggu sebentar'}
            {status === 'success' && 'Anda akan diarahkan ke halaman login'}
            {status === 'error' && 'Terjadi kesalahan'}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {message && (
            <Alert variant={status === 'success' ? 'default' : 'destructive'}>
              <AlertDescription>{message}</AlertDescription>
            </Alert>
          )}

          {status === 'success' && (
            <Button
              className="w-full"
              onClick={() => router.push('/')}
            >
              Kembali ke Halaman Utama
            </Button>
          )}

          {status === 'error' && (
            <div className="space-y-2">
              <Button
                className="w-full"
                onClick={() => router.push('/')}
              >
                Kembali ke Halaman Utama
              </Button>
              <p className="text-sm text-center text-gray-600">
                Butuh bantuan?{' '}
                <a href="mailto:support@tetakas.com" className="text-blue-600 hover:underline">
                  Hubungi Support
                </a>
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    }>
      <VerifyEmailContent />
    </Suspense>
  );
}
