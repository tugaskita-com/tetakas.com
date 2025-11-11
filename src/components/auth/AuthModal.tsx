'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, registerSchema, type LoginInput, type RegisterInput } from '@/lib/validations/auth';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/Dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Alert, AlertDescription } from '@/components/ui/Alert';

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultTab?: 'login' | 'register';
}

export function AuthModal({ open, onOpenChange, defaultTab = 'login' }: AuthModalProps) {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>(defaultTab);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loginForm = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const registerForm = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      phone: '',
    },
  });

  const handleLogin = async (data: LoginInput) => {
    try {
      setIsLoading(true);
      setError(null);

      console.log('🔐 Starting login process...', { email: data.email });

      console.log('📤 Calling signIn...');
      const result = await signIn('credentials', {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      console.log('📥 SignIn result:', result);

      if (result?.error) {
        console.error('❌ Login error:', result.error);

        // Map NextAuth error codes to user-friendly messages
        let errorMessage = 'Terjadi kesalahan saat login';

        if (result.error === 'CredentialsSignin') {
          errorMessage = 'Email atau password salah';
        } else if (result.error.includes('Email belum diverifikasi')) {
          errorMessage = 'Email belum diverifikasi. Silakan cek email Anda untuk verifikasi.';
        } else if (result.error.includes('dinonaktifkan')) {
          errorMessage = 'Akun Anda telah dinonaktifkan. Hubungi admin untuk info lebih lanjut.';
        } else {
          errorMessage = result.error;
        }

        setError(errorMessage);
      } else {
        console.log('✅ Login successful! Redirecting...');
        // Success - reload to update session
        window.location.href = '/dashboard';
      }
    } catch (err) {
      const error = err as Error;
      console.error('❌ Login exception:', error);
      setError(error.message || 'Terjadi kesalahan saat login');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (data: RegisterInput) => {
    try {
      setIsLoading(true);
      setError(null);

      console.log('📝 Starting registration process...', {
        name: data.name,
        email: data.email,
        phone: data.phone
      });

      console.log('📤 Sending registration request...');
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();
      console.log('📥 Registration response:', { status: response.status, result });

      if (!response.ok) {
        console.error('❌ Registration failed:', result.error);
        setError(result.error || 'Terjadi kesalahan saat registrasi');
        return;
      }

      console.log('✅ Registration successful!');
      setSuccess(result.message);
      registerForm.reset();

      // Switch to login tab after 2 seconds
      setTimeout(() => {
        setActiveTab('login');
        setSuccess(null);
      }, 2000);
    } catch (err) {
      const error = err as Error;
      console.error('❌ Registration exception:', error);
      setError(error.message || 'Terjadi kesalahan saat registrasi');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px] p-0 gap-0 overflow-hidden border-0">
        {/* Header with gradient background */}
        <div className="relative bg-gradient-to-br from-primary-500 via-primary-600 to-primary-700 px-6 py-8 text-white">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
              backgroundSize: '20px 20px'
            }}></div>
          </div>
          <div className="relative">
            <div className="flex items-center justify-center mb-3">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                <span className="text-2xl">⚡</span>
              </div>
            </div>
            <DialogTitle className="text-2xl font-bold text-center mb-2">
              Selamat Datang di Tetakas
            </DialogTitle>
            <DialogDescription className="text-center text-primary-100">
              Kelola warung lebih mudah, bahkan tanpa internet!
            </DialogDescription>
          </div>
        </div>

        {/* Content area */}
        <div className="p-6">
          <Tabs
            value={activeTab}
            onValueChange={(v) => {
              setActiveTab(v as 'login' | 'register');
              // Clear error and success messages when switching tabs
              setError(null);
              setSuccess(null);
            }}
          >
            <TabsList className="grid w-full grid-cols-2 mb-6 bg-gray-100">
              <TabsTrigger
                value="login"
                className="data-[state=active]:bg-white data-[state=active]:text-primary-600 data-[state=active]:shadow-sm"
              >
                Masuk
              </TabsTrigger>
              <TabsTrigger
                value="register"
                className="data-[state=active]:bg-white data-[state=active]:text-primary-600 data-[state=active]:shadow-sm"
              >
                Daftar Baru
              </TabsTrigger>
            </TabsList>

            {/* Login Tab */}
            <TabsContent value="login" className="space-y-4 mt-0">
              {error && (
                <Alert variant="destructive" className="border-red-300 bg-red-50 shadow-sm">
                  <AlertDescription className="text-red-800 font-medium flex items-center gap-2">
                    <span className="text-lg">⚠️</span>
                    <span>{error}</span>
                  </AlertDescription>
                </Alert>
              )}

              <form
                onSubmit={(e) => {
                  console.log('📋 Login form submit triggered');
                  console.log('📊 Form state:', {
                    isValid: loginForm.formState.isValid,
                    errors: loginForm.formState.errors,
                    values: loginForm.getValues()
                  });
                  loginForm.handleSubmit(handleLogin)(e);
                }}
                className="space-y-5"
              >
                <div className="space-y-2">
                  <Label htmlFor="login-email" className="text-sm font-medium text-gray-700">
                    Email
                  </Label>
                  <Input
                    id="login-email"
                    type="email"
                    placeholder="nama@email.com"
                    className="h-11 border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                    {...loginForm.register('email')}
                    disabled={isLoading}
                  />
                  {loginForm.formState.errors.email && (
                    <p className="text-sm text-red-600 flex items-center gap-1">
                      <span>⚠</span> {loginForm.formState.errors.email.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="login-password" className="text-sm font-medium text-gray-700">
                    Password
                  </Label>
                  <Input
                    id="login-password"
                    type="password"
                    placeholder="••••••••"
                    className="h-11 border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                    {...loginForm.register('password')}
                    disabled={isLoading}
                  />
                  {loginForm.formState.errors.password && (
                    <p className="text-sm text-red-600 flex items-center gap-1">
                      <span>⚠</span> {loginForm.formState.errors.password.message}
                    </p>
                  )}
                </div>

                <div className="text-right">
                  <button
                    type="button"
                    className="text-sm font-medium text-primary-600 hover:text-primary-700 hover:underline transition-colors"
                    onClick={() => {
                      alert('Fitur lupa password akan segera hadir!');
                    }}
                  >
                    Lupa password?
                  </button>
                </div>

                <Button
                  type="submit"
                  className="w-full h-11 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white font-semibold shadow-md hover:shadow-lg transition-all"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <span className="animate-spin">⏳</span> Memproses...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      Masuk <span>→</span>
                    </span>
                  )}
                </Button>
              </form>
            </TabsContent>

          {/* Register Tab */}
          <TabsContent value="register" className="space-y-4 mt-0">
            {error && (
              <Alert variant="destructive" className="border-red-300 bg-red-50 shadow-sm">
                <AlertDescription className="text-red-800 font-medium flex items-center gap-2">
                  <span className="text-lg">⚠️</span>
                  <span>{error}</span>
                </AlertDescription>
              </Alert>
            )}

            {success && (
              <Alert className="border-green-300 bg-green-50 shadow-sm">
                <AlertDescription className="text-green-800 font-medium flex items-center gap-2">
                  <span className="text-lg">✅</span>
                  <span>{success}</span>
                </AlertDescription>
              </Alert>
            )}

            <form
              onSubmit={(e) => {
                console.log('📋 Form submit triggered');
                console.log('📊 Form state:', {
                  isValid: registerForm.formState.isValid,
                  errors: registerForm.formState.errors,
                  values: registerForm.getValues()
                });
                registerForm.handleSubmit(handleRegister)(e);
              }}
              className="space-y-5"
            >
              <div className="space-y-2">
                <Label htmlFor="register-name" className="text-sm font-medium text-gray-700">
                  Nama Lengkap
                </Label>
                <Input
                  id="register-name"
                  type="text"
                  placeholder="Nama lengkap Anda"
                  className="h-11 border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                  {...registerForm.register('name')}
                  disabled={isLoading}
                />
                {registerForm.formState.errors.name && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <span>⚠</span> {registerForm.formState.errors.name.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="register-email" className="text-sm font-medium text-gray-700">
                  Email
                </Label>
                <Input
                  id="register-email"
                  type="email"
                  placeholder="nama@email.com"
                  className="h-11 border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                  {...registerForm.register('email')}
                  disabled={isLoading}
                />
                {registerForm.formState.errors.email && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <span>⚠</span> {registerForm.formState.errors.email.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="register-phone" className="text-sm font-medium text-gray-700">
                  No. Telepon
                </Label>
                <Input
                  id="register-phone"
                  type="number"
                  placeholder="08123456789"
                  className="h-11 border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                  {...registerForm.register('phone')}
                  disabled={isLoading}
                />
                {registerForm.formState.errors.phone && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <span>⚠</span> {registerForm.formState.errors.phone.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="register-password" className="text-sm font-medium text-gray-700">
                  Password
                </Label>
                <Input
                  id="register-password"
                  type="password"
                  placeholder="••••••••"
                  className="h-11 border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                  {...registerForm.register('password')}
                  disabled={isLoading}
                />
                {registerForm.formState.errors.password && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <span>⚠</span> {registerForm.formState.errors.password.message}
                  </p>
                )}
                <p className="text-xs text-gray-500 flex items-center gap-1">
                  <span>ℹ</span> Min 8 karakter, harus ada huruf besar, kecil, dan angka
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="register-confirm-password" className="text-sm font-medium text-gray-700">
                  Konfirmasi Password
                </Label>
                <Input
                  id="register-confirm-password"
                  type="password"
                  placeholder="••••••••"
                  className="h-11 border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                  {...registerForm.register('confirmPassword')}
                  disabled={isLoading}
                />
                {registerForm.formState.errors.confirmPassword && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <span>⚠</span> {registerForm.formState.errors.confirmPassword.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                className="w-full h-11 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white font-semibold shadow-md hover:shadow-lg transition-all"
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="animate-spin">⏳</span> Memproses...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    Daftar Sekarang <span>→</span>
                  </span>
                )}
              </Button>

              <p className="text-xs text-center text-gray-500 pt-2">
                Dengan mendaftar, Anda menyetujui{' '}
                <a href="#" className="text-primary-600 hover:text-primary-700 hover:underline font-medium transition-colors">
                  Syarat & Ketentuan
                </a>{' '}
                kami
              </p>
            </form>
          </TabsContent>
        </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}
