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
import { Stepper, Step } from '@/components/ui/Stepper';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import imageCompression from 'browser-image-compression';

// Schema for the entire form
const outletSchema = z.object({
  // Step 1: Basic Info
  name: z.string().min(3, 'Nama warung minimal 3 karakter').max(100),
  type: z.enum(['WARTEG', 'RM_PADANG', 'CAFE', 'RUMAH_MAKAN', 'KEDAI_KOPI', 'OTHER']),
  description: z.string().max(500).optional(),

  // Step 2: Address
  address: z.string().optional(),
  city: z.string().optional(),
  province: z.string().optional(),
  postalCode: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().optional(),

  // Step 3: Operating Hours
  operatingHours: z.object({
    open: z.string().regex(/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/, 'Format jam tidak valid'),
    close: z.string().regex(/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/, 'Format jam tidak valid'),
    days: z.array(z.number().min(0).max(6)).min(1, 'Pilih minimal 1 hari'),
  }).optional(),

  // Step 4: Logo
  logoUrl: z.string().optional(),
});

type OutletFormData = z.infer<typeof outletSchema>;

const STEPS: Step[] = [
  { id: 1, title: 'Info Dasar', description: 'Nama & jenis warung' },
  { id: 2, title: 'Alamat', description: 'Lokasi warung' },
  { id: 3, title: 'Jam Operasional', description: 'Jam buka & tutup' },
  { id: 4, title: 'Logo', description: 'Upload logo (opsional)' },
  { id: 5, title: 'Konfirmasi', description: 'Review data' },
];

const OUTLET_TYPES = [
  { value: 'WARTEG', label: 'Warteg', icon: '🍛' },
  { value: 'RM_PADANG', label: 'Rumah Makan Padang', icon: '🌶️' },
  { value: 'CAFE', label: 'Cafe', icon: '☕' },
  { value: 'RUMAH_MAKAN', label: 'Rumah Makan', icon: '🍽️' },
  { value: 'KEDAI_KOPI', label: 'Kedai Kopi', icon: '☕' },
  { value: 'OTHER', label: 'Lainnya', icon: '🏪' },
];

const DAYS_OF_WEEK = [
  { value: 0, label: 'Minggu' },
  { value: 1, label: 'Senin' },
  { value: 2, label: 'Selasa' },
  { value: 3, label: 'Rabu' },
  { value: 4, label: 'Kamis' },
  { value: 5, label: 'Jumat' },
  { value: 6, label: 'Sabtu' },
];

export default function SetupOutletPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  const form = useForm<OutletFormData>({
    resolver: zodResolver(outletSchema),
    defaultValues: {
      name: '',
      type: 'WARTEG',
      description: '',
      address: '',
      city: '',
      province: '',
      postalCode: '',
      phone: '',
      email: '',
      operatingHours: {
        open: '08:00',
        close: '20:00',
        days: [1, 2, 3, 4, 5, 6], // Monday to Saturday
      },
      logoUrl: '',
    },
  });

  const handleNext = async () => {
    // Validate current step before moving forward
    const fieldsToValidate = getFieldsForStep(currentStep);
    const isValid = await form.trigger(fieldsToValidate);

    if (isValid) {
      if (currentStep < 5) {
        setCurrentStep(currentStep + 1);
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const getFieldsForStep = (step: number): (keyof OutletFormData)[] => {
    switch (step) {
      case 1:
        return ['name', 'type'];
      case 2:
        return ['address', 'city', 'province', 'postalCode', 'phone', 'email'];
      case 3:
        return ['operatingHours'];
      case 4:
        return ['logoUrl'];
      default:
        return [];
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      // Compress image
      const compressedFile = await imageCompression(file, {
        maxSizeMB: 0.5,
        maxWidthOrHeight: 512,
        useWebWorker: true,
      });

      // Convert to base64
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        form.setValue('logoUrl', base64);
        setLogoPreview(base64);
      };
      reader.readAsDataURL(compressedFile);
    } catch (err) {
      console.error('Image compression failed:', err);
      setError('Gagal mengkompresi gambar');
    }
  };

  const handleSubmit = async (data: OutletFormData) => {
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

  const toggleDay = (day: number) => {
    const currentDays = form.watch('operatingHours.days') || [];
    const newDays = currentDays.includes(day)
      ? currentDays.filter((d) => d !== day)
      : [...currentDays, day].sort();

    form.setValue('operatingHours.days', newDays);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-3xl">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl">Setup Warung Anda</CardTitle>
          <CardDescription>
            Isi informasi warung Anda untuk mulai menggunakan TetaKas
          </CardDescription>

          <div className="mt-6">
            <Stepper steps={STEPS} currentStep={currentStep} />
          </div>
        </CardHeader>

        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            {/* Step 1: Basic Info */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">
                    Nama Warung <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="name"
                    placeholder="Contoh: Warteg Bu Tini"
                    {...form.register('name')}
                  />
                  {form.formState.errors.name && (
                    <p className="text-sm text-red-500 mt-1">
                      {form.formState.errors.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <Label>
                    Jenis Warung <span className="text-red-500">*</span>
                  </Label>
                  <div className="grid grid-cols-2 gap-3 mt-2">
                    {OUTLET_TYPES.map((type) => {
                      const isSelected = form.watch('type') === type.value;
                      return (
                        <button
                          key={type.value}
                          type="button"
                          onClick={() => form.setValue('type', type.value as any)}
                          className={`p-4 border-2 rounded-lg text-left transition-all ${
                            isSelected
                              ? 'border-blue-600 bg-blue-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="text-2xl mb-1">{type.icon}</div>
                          <div className="font-medium">{type.label}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Address */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="address">Alamat</Label>
                  <Input
                    id="address"
                    placeholder="Jl. Contoh No. 123"
                    {...form.register('address')}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="city">Kota</Label>
                    <Input
                      id="city"
                      placeholder="Jakarta"
                      {...form.register('city')}
                    />
                  </div>
                  <div>
                    <Label htmlFor="province">Provinsi</Label>
                    <Input
                      id="province"
                      placeholder="DKI Jakarta"
                      {...form.register('province')}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="postalCode">Kode Pos</Label>
                  <Input
                    id="postalCode"
                    placeholder="12345"
                    maxLength={5}
                    {...form.register('postalCode')}
                  />
                  {form.formState.errors.postalCode && (
                    <p className="text-sm text-red-500 mt-1">
                      {form.formState.errors.postalCode.message}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="phone">No. Telepon</Label>
                    <Input
                      id="phone"
                      placeholder="08123456789"
                      {...form.register('phone')}
                    />
                    {form.formState.errors.phone && (
                      <p className="text-sm text-red-500 mt-1">
                        {form.formState.errors.phone.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="email@contoh.com"
                      {...form.register('email')}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Operating Hours */}
            {currentStep === 3 && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="open">Jam Buka</Label>
                    <Input
                      id="open"
                      type="time"
                      {...form.register('operatingHours.open')}
                    />
                  </div>
                  <div>
                    <Label htmlFor="close">Jam Tutup</Label>
                    <Input
                      id="close"
                      type="time"
                      {...form.register('operatingHours.close')}
                    />
                  </div>
                </div>

                <div>
                  <Label>Hari Operasional</Label>
                  <div className="grid grid-cols-7 gap-2 mt-2">
                    {DAYS_OF_WEEK.map((day) => {
                      const isSelected = (form.watch('operatingHours.days') || []).includes(day.value);
                      return (
                        <button
                          key={day.value}
                          type="button"
                          onClick={() => toggleDay(day.value)}
                          className={`p-2 text-sm border-2 rounded-lg font-medium transition-all ${
                            isSelected
                              ? 'border-blue-600 bg-blue-50 text-blue-600'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          {day.label.substring(0, 3)}
                        </button>
                      );
                    })}
                  </div>
                  {form.formState.errors.operatingHours?.days && (
                    <p className="text-sm text-red-500 mt-1">
                      {form.formState.errors.operatingHours.days.message}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Step 4: Logo */}
            {currentStep === 4 && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="logo">Upload Logo (Opsional)</Label>
                  <div className="mt-2">
                    {logoPreview ? (
                      <div className="flex flex-col items-center gap-4">
                        <img
                          src={logoPreview}
                          alt="Logo preview"
                          className="w-32 h-32 object-cover rounded-lg border-2 border-gray-200"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setLogoPreview(null);
                            form.setValue('logoUrl', '');
                          }}
                        >
                          Hapus Logo
                        </Button>
                      </div>
                    ) : (
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                        <input
                          id="logo"
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                        <label
                          htmlFor="logo"
                          className="cursor-pointer flex flex-col items-center"
                        >
                          <div className="text-4xl mb-2">📷</div>
                          <p className="text-sm text-gray-600">
                            Klik untuk upload logo
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            PNG, JPG (max 500KB)
                          </p>
                        </label>
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 mt-2">
                    Logo akan di-compress otomatis untuk menghemat ruang penyimpanan
                  </p>
                </div>
              </div>
            )}

            {/* Step 5: Confirmation */}
            {currentStep === 5 && (
              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-semibold text-blue-900 mb-3">
                    Review Data Warung Anda
                  </h3>
                  <dl className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-gray-600">Nama:</dt>
                      <dd className="font-medium">{form.watch('name')}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-gray-600">Jenis:</dt>
                      <dd className="font-medium">
                        {OUTLET_TYPES.find((t) => t.value === form.watch('type'))?.label}
                      </dd>
                    </div>
                    {form.watch('address') && (
                      <div className="flex justify-between">
                        <dt className="text-gray-600">Alamat:</dt>
                        <dd className="font-medium text-right max-w-xs">
                          {form.watch('address')}
                        </dd>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <dt className="text-gray-600">Jam Operasional:</dt>
                      <dd className="font-medium">
                        {form.watch('operatingHours.open')} - {form.watch('operatingHours.close')}
                      </dd>
                    </div>
                  </dl>
                </div>

                <Alert>
                  <AlertDescription>
                    Setelah warung dibuat, Anda akan mendapatkan 8 kategori default
                    dan trial subscription selama 7 hari.
                  </AlertDescription>
                </Alert>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between pt-6 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={handleBack}
                disabled={currentStep === 1 || isLoading}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Kembali
              </Button>

              {currentStep < 5 ? (
                <Button type="button" onClick={handleNext}>
                  Selanjutnya
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? (
                    'Menyimpan...'
                  ) : (
                    <>
                      <Check className="w-4 h-4 mr-2" />
                      Selesai
                    </>
                  )}
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
