'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Alert, AlertDescription } from '@/components/ui/Alert';

const outletSchema = z.object({
  name: z.string().min(3, 'Nama warung minimal 3 karakter').max(100, 'Nama warung maksimal 100 karakter'),
  type: z.string().min(1, 'Jenis warung wajib dipilih'),
  address: z.string().optional(),
  city: z.string().optional(),
  province: z.string().optional(),
  phone: z.string().optional(),
});

type OutletInput = z.infer<typeof outletSchema>;

export default function SetupWarungPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<OutletInput>({
    resolver: zodResolver(outletSchema),
    defaultValues: {
      name: '',
      type: 'warteg',
      address: '',
      city: '',
      province: '',
      phone: '',
    },
  });

  const handleSubmit = async (data: OutletInput) => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch('/api/outlets/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || 'Terjadi kesalahan saat setup warung');
        return;
      }

      // Success - redirect to dashboard
      router.push('/dashboard');
      router.refresh();
    } catch (err) {
      const error = err as Error;
      setError(error.message || 'Terjadi kesalahan saat setup warung');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl">Setup Warung Anda</CardTitle>
          <CardDescription>
            Langkah terakhir sebelum mulai menggunakan Tetakas.com
          </CardDescription>
        </CardHeader>

        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            {/* Nama Warung */}
            <div className="space-y-2">
              <Label htmlFor="name">
                Nama Warung <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                type="text"
                placeholder="Contoh: Warung Makan Bu Tini"
                {...form.register('name')}
                disabled={isLoading}
              />
              {form.formState.errors.name && (
                <p className="text-sm text-red-500">
                  {form.formState.errors.name.message}
                </p>
              )}
            </div>

            {/* Jenis Warung */}
            <div className="space-y-2">
              <Label htmlFor="type">
                Jenis Warung <span className="text-red-500">*</span>
              </Label>
              <select
                id="type"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                {...form.register('type')}
                disabled={isLoading}
              >
                <option value="warteg">Warteg</option>
                <option value="rumah_makan">Rumah Makan</option>
                <option value="kafe">Kafe</option>
                <option value="kedai_kopi">Kedai Kopi</option>
                <option value="toko">Toko</option>
                <option value="minimarket">Minimarket</option>
                <option value="lainnya">Lainnya</option>
              </select>
              {form.formState.errors.type && (
                <p className="text-sm text-red-500">
                  {form.formState.errors.type.message}
                </p>
              )}
            </div>

            {/* Alamat */}
            <div className="space-y-2">
              <Label htmlFor="address">Alamat (Opsional)</Label>
              <Input
                id="address"
                type="text"
                placeholder="Jl. Contoh No. 123"
                {...form.register('address')}
                disabled={isLoading}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Kota */}
              <div className="space-y-2">
                <Label htmlFor="city">Kota (Opsional)</Label>
                <Input
                  id="city"
                  type="text"
                  placeholder="Contoh: Jakarta"
                  {...form.register('city')}
                  disabled={isLoading}
                />
              </div>

              {/* Provinsi */}
              <div className="space-y-2">
                <Label htmlFor="province">Provinsi (Opsional)</Label>
                <Input
                  id="province"
                  type="text"
                  placeholder="Contoh: DKI Jakarta"
                  {...form.register('province')}
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* No. Telepon */}
            <div className="space-y-2">
              <Label htmlFor="phone">No. Telepon Warung (Opsional)</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="08123456789"
                {...form.register('phone')}
                disabled={isLoading}
              />
            </div>

            <div className="flex gap-3">
              <Button
                type="submit"
                className="flex-1"
                disabled={isLoading}
              >
                {isLoading ? 'Menyimpan...' : 'Mulai Sekarang'}
              </Button>
            </div>

            <p className="text-xs text-center text-gray-500">
              Data ini dapat diubah nanti di pengaturan
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
