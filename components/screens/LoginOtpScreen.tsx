'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useDairy } from '../DairyContext';

export function LoginOtpScreen() {
  const {
    center,
    updateCenterProfile,
    connectGoogleCloud,
    navigate,
    showToast,
    t,
  } = useDairy();

  const [phone, setPhone] = useState(center.phone);
  const [editingPhone, setEditingPhone] = useState(false);
  const [otp, setOtp] = useState<string[]>(['4', '8', '2', '9']);
  const [secondsLeft, setSecondsLeft] = useState<number>(24);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [secondsLeft]);

  const handleOtpChange = (index: number, raw: string) => {
    const digit = raw.replace(/[^0-9]/g, '').slice(-1);
    const next = [...otp];
    next[index] = digit;
    setOtp(next);
    if (digit && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length < 4) {
      showToast('Please enter the 4-digit OTP');
      return;
    }
    updateCenterProfile({ phone });
    showToast(`Welcome back, ${center.operatorName}`);
    navigate('home');
  };

  const formattedTimer = `00:${String(secondsLeft).padStart(2, '0')}`;

  return (
    <div className="min-h-screen max-w-md mx-auto bg-background flex flex-col justify-between px-gutter-lg py-gutter-lg">
      {/* Top Minimal Header */}
      <header className="flex items-center justify-end">
        <div
          className="bg-surface border border-outline rounded-full p-1 inline-flex items-center gap-1"
          role="group"
          aria-label="Language toggle"
        >
          <button
            type="button"
            onClick={() => updateCenterProfile({ language: 'hi' })}
            className={`min-h-9 px-3 rounded-full font-label text-label-sm transition-colors ${
              center.language === 'hi'
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            हिन्दी
          </button>
          <button
            type="button"
            onClick={() => updateCenterProfile({ language: 'en' })}
            className={`min-h-9 px-3 rounded-full font-label text-label-sm transition-colors ${
              center.language === 'en'
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            EN
          </button>
        </div>
      </header>

      {/* Main Centered Auth Content */}
      <main className="flex-1 flex flex-col justify-center gap-gutter-xl py-gutter-xl">
        {/* Brand Hero Section */}
        <section aria-label="DairyFlow Brand" className="flex flex-col items-center text-center gap-gutter-md">
          <div className="w-16 h-16 rounded-lg bg-primary text-on-primary flex items-center justify-center">
            <span className="material-symbols-outlined icon-filled text-display-lg" aria-hidden="true">
              water_drop
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-display-lg-mobile text-on-surface">DairyFlow</h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Smart Milk Collection &amp; Khata
            </p>
          </div>
        </section>

        {/* Login & OTP Card */}
        <form
          onSubmit={handleVerify}
          aria-label="Dairy Owner Login"
          className="bg-surface border border-outline rounded-md p-gutter-xl flex flex-col gap-gutter-lg"
        >
          <h2 className="font-headline text-headline-md text-on-surface">{t('dairyOwnerLogin')}</h2>

          {/* Registered Phone Row */}
          <div className="bg-surface-variant rounded-md px-gutter-md py-gutter-md flex items-center justify-between gap-gutter-sm">
            {editingPhone ? (
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value.slice(0, 24))}
                className="flex-1 bg-surface border border-primary rounded-sm px-2.5 py-1.5 font-title text-title-md text-on-surface tabular-nums focus:outline-none"
                autoFocus
              />
            ) : (
              <span className="font-title text-title-md text-on-surface tabular-nums">{phone}</span>
            )}
            <button
              type="button"
              onClick={() => {
                if (editingPhone) {
                  setSecondsLeft(24);
                  showToast(`OTP resent to ${phone}`);
                }
                setEditingPhone((v) => !v);
              }}
              className="font-label text-label-lg text-primary hover:underline px-2 py-1 shrink-0"
            >
              {editingPhone ? 'Done' : 'Edit'}
            </button>
          </div>

          {/* 4-Digit OTP Boxes */}
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-sm text-on-surface-variant">
              Enter 4-Digit OTP sent via SMS
            </span>
            <div className="grid grid-cols-4 gap-gutter-md">
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => {
                    inputRefs.current[i] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(i, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(i, e)}
                  aria-label={`OTP digit ${i + 1}`}
                  className={`w-full h-14 text-center rounded-md text-on-surface font-headline text-headline-lg tabular-nums focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none ${
                    i === 3
                      ? 'bg-surface border-2 border-primary'
                      : 'bg-background border border-outline-strong'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Resend Row */}
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-body text-label-sm text-on-surface-variant">
              Didn&apos;t receive code?
            </span>
            {secondsLeft > 0 ? (
              <span className="font-label text-label-sm text-on-warning-container tabular-nums">
                Resend in {formattedTimer}
              </span>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSecondsLeft(24);
                  showToast(`New OTP sent to ${phone}`);
                }}
                className="font-label text-label-sm text-primary hover:underline"
              >
                Resend OTP
              </button>
            )}
          </div>

          {/* Verify & Login CTA */}
          <button
            type="submit"
            className="w-full min-h-12 py-3.5 px-gutter-lg rounded-md bg-primary text-on-primary font-label text-label-lg flex items-center justify-center hover:opacity-95 transition-opacity"
          >
            {t('verifyLogin')}
          </button>

          {/* Optional Cloud Sync Sign-In */}
          <button
            type="button"
            onClick={async () => {
              await connectGoogleCloud();
              navigate('home');
            }}
            className="w-full min-h-11 px-gutter-md rounded-md bg-surface border border-outline-strong text-on-surface font-label text-label-sm flex items-center justify-center gap-2 hover:bg-surface-variant transition-colors"
          >
            <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
              cloud_sync
            </span>
            <span>Sign in with Google for Cloud Backup</span>
          </button>
        </form>
      </main>

      {/* Subtle Footer Note */}
      <footer className="py-gutter-md flex items-center justify-center gap-1.5 text-on-surface-variant">
        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
          lock
        </span>
        <span className="font-label text-label-sm">
          100% Offline-Ready • Daily Cloud Backup
        </span>
      </footer>
    </div>
  );
}
