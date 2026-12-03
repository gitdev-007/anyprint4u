import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Mail,
  MapPin,
  MessageCircle,
  Printer,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { setLocalSession, type AccountSegment } from '../../lib/auth';
import { lookupPincode, sendAuthOtp, signupAccount, verifyAuthOtp } from '../../lib/authApi';

const SEGMENTS: Array<{
  id: AccountSegment;
  title: string;
  subtitle: string;
  badge: string;
  icon: typeof Printer;
}> = [
  {
    id: 'PRINT_PARTNER',
    title: 'PRINT PARTNER',
    subtitle: 'For printers and resellers looking for wholesale prices.',
    badge: 'Wholesale & Trade',
    icon: Printer,
  },
  {
    id: 'CORPORATE_USER',
    title: 'CORPORATE USER',
    subtitle: 'For companies looking for gifting, branding and printing solutions.',
    badge: 'B2B & GST Billing',
    icon: Building2,
  },
  {
    id: 'CUSTOMER',
    title: 'CUSTOMER',
    subtitle: 'For personal orders like gifts, printing and custom products.',
    badge: 'Personal & Express',
    icon: UserCheck,
  },
];

export default function SignupView() {
  const [step, setStep] = useState<1 | 2>(1);
  const [segment, setSegment] = useState<AccountSegment>('CUSTOMER');

  // Form fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [emailVerified, setEmailVerified] = useState(false);
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailOtpCode, setEmailOtpCode] = useState('');
  const [emailDevOtp, setEmailDevOtp] = useState<string | null>(null);
  const [emailBusy, setEmailBusy] = useState(false);

  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [whatsappVerified, setWhatsappVerified] = useState(false);
  const [whatsappOtpSent, setWhatsappOtpSent] = useState(false);
  const [whatsappOtpCode, setWhatsappOtpCode] = useState('');
  const [whatsappDevOtp, setWhatsappDevOtp] = useState<string | null>(null);
  const [whatsappBusy, setWhatsappBusy] = useState(false);

  const [alternatePhone, setAlternatePhone] = useState('');
  const [needsGstInvoice, setNeedsGstInvoice] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [gstin, setGstin] = useState('');

  const [addressLine, setAddressLine] = useState('');
  const [pincode, setPincode] = useState('');
  const [stateName, setStateName] = useState('');
  const [city, setCity] = useState('');
  const [pincodeLoading, setPincodeLoading] = useState(false);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlStep = params.get('step');
    const urlSegment = params.get('segment') as AccountSegment | null;
    if (
      urlSegment &&
      (urlSegment === 'PRINT_PARTNER' || urlSegment === 'CORPORATE_USER' || urlSegment === 'CUSTOMER')
    ) {
      setSegment(urlSegment);
    }
    if (urlStep === '2') {
      setStep(2);
    }
  }, []);

  function selectSegment(seg: AccountSegment) {
    setSegment(seg);
    setStep(2);
    const url = new URL(window.location.href);
    url.searchParams.set('step', '2');
    url.searchParams.set('segment', seg);
    window.history.replaceState({}, '', url.toString());
  }

  function goBackToStep1() {
    setStep(1);
    const url = new URL(window.location.href);
    url.searchParams.delete('step');
    url.searchParams.delete('segment');
    window.history.replaceState({}, '', url.toString());
  }

  const completion = useMemo(() => {
    let done = 0;
    if (fullName.trim().length >= 2) done++;
    if (email.includes('@')) done++;
    if (whatsappNumber.replace(/\D/g, '').length === 10) done++;
    if (addressLine.trim().length >= 5) done++;
    if (/^\d{6}$/.test(pincode) && city.trim() && stateName.trim()) done++;
    if (
      password.length >= 8 &&
      /\d/.test(password) &&
      /[^A-Za-z0-9]/.test(password) &&
      password === confirmPassword
    ) {
      done++;
    }
    return { done, total: 6, percent: Math.round((done / 6) * 100) };
  }, [fullName, email, whatsappNumber, addressLine, pincode, city, stateName, password, confirmPassword]);

  async function handleSendEmailOtp() {
    setError(null);
    if (!email.includes('@')) {
      setError('Enter a valid email address first.');
      return;
    }
    setEmailBusy(true);
    try {
      const res = await sendAuthOtp({
        channel: 'email',
        target: email.trim(),
        purpose: 'verify_email',
      });
      setEmailOtpSent(true);
      if (res.devOtp) setEmailDevOtp(res.devOtp);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send email OTP.');
    } finally {
      setEmailBusy(false);
    }
  }

  async function handleVerifyEmailOtp() {
    setError(null);
    setEmailBusy(true);
    try {
      const ok = await verifyAuthOtp({
        channel: 'email',
        target: email.trim(),
        purpose: 'verify_email',
        code: emailOtpCode.trim(),
      });
      if (ok) setEmailVerified(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid email OTP.');
    } finally {
      setEmailBusy(false);
    }
  }

  async function handleSendWhatsappOtp() {
    setError(null);
    const clean = whatsappNumber.replace(/\D/g, '').slice(-10);
    if (clean.length !== 10) {
      setError('Enter a valid 10-digit WhatsApp number first.');
      return;
    }
    setWhatsappBusy(true);
    try {
      const res = await sendAuthOtp({
        channel: 'whatsapp',
        target: clean,
        purpose: 'verify_whatsapp',
      });
      setWhatsappOtpSent(true);
      if (res.devOtp) setWhatsappDevOtp(res.devOtp);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send WhatsApp verification code.');
    } finally {
      setWhatsappBusy(false);
    }
  }

  async function handleVerifyWhatsappOtp() {
    setError(null);
    const clean = whatsappNumber.replace(/\D/g, '').slice(-10);
    setWhatsappBusy(true);
    try {
      const ok = await verifyAuthOtp({
        channel: 'whatsapp',
        target: clean,
        purpose: 'verify_whatsapp',
        code: whatsappOtpCode.trim(),
      });
      if (ok) setWhatsappVerified(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid WhatsApp OTP.');
    } finally {
      setWhatsappBusy(false);
    }
  }

  async function handlePincodeChange(val: string) {
    const clean = val.replace(/\D/g, '').slice(0, 6);
    setPincode(clean);
    if (clean.length === 6) {
      setPincodeLoading(true);
      try {
        const info = await lookupPincode(clean);
        setCity(info.city);
        setStateName(info.state);
      } catch {
        // Allow manual entry if offline
      } finally {
        setPincodeLoading(false);
      }
    }
  }

  function handleClear() {
    setFullName('');
    setEmail('');
    setEmailVerified(false);
    setEmailOtpSent(false);
    setEmailOtpCode('');
    setWhatsappNumber('');
    setWhatsappVerified(false);
    setWhatsappOtpSent(false);
    setWhatsappOtpCode('');
    setAlternatePhone('');
    setNeedsGstInvoice(false);
    setCompanyName('');
    setGstin('');
    setAddressLine('');
    setPincode('');
    setStateName('');
    setCity('');
    setPassword('');
    setConfirmPassword('');
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('Password and Confirm Password do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const { token, user } = await signupAccount({
        segment,
        fullName: fullName.trim(),
        email: email.trim(),
        whatsappNumber: whatsappNumber.replace(/\D/g, '').slice(-10),
        alternatePhone: alternatePhone.trim() || undefined,
        needsGstInvoice,
        gstin: needsGstInvoice ? gstin.trim() : undefined,
        companyName: needsGstInvoice ? companyName.trim() : undefined,
        addressLine: addressLine.trim(),
        pincode: pincode.trim(),
        state: stateName.trim(),
        city: city.trim(),
        password,
        emailVerified,
        whatsappVerified,
      });

      setLocalSession(token, user, true);
      window.location.href = '/account/';
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create account.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Minimal Centered Logo Header */}
      <header className="w-full bg-white border-b border-slate-200 py-4 px-6 flex justify-center">
        <a href="/" className="flex flex-col items-center">
          <div className="text-2xl font-black tracking-tight leading-none">
            <span className="text-sky-500">SHREE</span>
            <span className="text-pink-600">91</span>
          </div>
          <span className="text-[11px] font-medium text-slate-500 mt-1">
            Jaipur&apos;s Affordable Printing &amp; Gifting Solution
          </span>
        </a>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        {step === 1 ? (
          /* STEP 1: Role Selection Card (matching Super91) */
          <div className="w-full max-w-5xl bg-white rounded-3xl shadow-xl border border-slate-200/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-5 bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 text-white p-8 sm:p-10 flex flex-col justify-between">
              <div className="space-y-5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold">
                  <ShieldCheck className="w-4 h-4 text-emerald-300" />
                  <span>Step 1 of 2 · Account Type</span>
                </div>
                <h1 className="text-3xl font-extrabold tracking-tight leading-tight">
                  Join Our Print Community
                </h1>
                <p className="text-sm text-blue-100 leading-relaxed">
                  Choose the account segment that best fits how you order — unlock tailored pricing,
                  GST invoicing, and 50 welcome Super Coins.
                </p>
              </div>
              <div className="pt-8 mt-8 border-t border-white/15 text-xs text-blue-100">
                Already have an account?{' '}
                <a href="/login/" className="text-white font-bold underline underline-offset-4">
                  Sign in here →
                </a>
              </div>
            </div>

            <div className="lg:col-span-7 p-8 sm:p-10 space-y-5">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                  Select Your Account Type
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Pick one option below to continue to registration.
                </p>
              </div>

              <div className="space-y-3.5">
                {SEGMENTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectSegment(item.id)}
                      className="w-full text-left p-5 rounded-2xl border-2 border-slate-200 hover:border-blue-600 hover:bg-blue-50/40 transition-all flex items-center justify-between gap-4 group"
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-slate-900 text-sm tracking-wide">
                              {item.title}
                            </span>
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                              {item.badge}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-1">{item.subtitle}</p>
                        </div>
                      </div>
                      <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-blue-600 shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* STEP 2: Full Registration Form (matching Super91) */
          <div className="w-full max-w-4xl bg-white rounded-3xl shadow-xl border border-slate-200/80 overflow-hidden">
            {/* Top Progress Header */}
            <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-700 text-white px-6 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={goBackToStep1}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-xs font-bold transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
                <div>
                  <div className="text-xs text-blue-100 font-semibold uppercase tracking-wider">
                    {segment.replace('_', ' ')} REGISTRATION
                  </div>
                  <h1 className="text-lg sm:text-xl font-extrabold">Complete Your Profile</h1>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-xs font-extrabold">{completion.percent}%</div>
                  <div className="text-[10px] text-blue-100 uppercase tracking-wider">
                    {completion.done} / {completion.total} REQUIRED
                  </div>
                </div>
                <div className="w-24 h-2 rounded-full bg-white/20 overflow-hidden">
                  <div
                    className="h-full bg-emerald-400 transition-all duration-300"
                    style={{ width: `${completion.percent}%` }}
                  />
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
              {error && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* 1. Full Name */}
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                {/* 2. Email Address + Verify Email */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Email Address *
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1 flex items-center">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setEmailVerified(false);
                          setEmailOtpSent(false);
                        }}
                        placeholder="you@example.com"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleSendEmailOtp}
                      disabled={emailBusy || emailVerified}
                      className={`px-3.5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                        emailVerified
                          ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                          : 'bg-blue-600 hover:bg-blue-700 text-white'
                      }`}
                    >
                      {emailVerified ? 'Verified ✓' : emailBusy ? 'Sending...' : 'Verify Email'}
                    </button>
                  </div>

                  {emailOtpSent && !emailVerified && (
                    <div className="mt-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      {emailDevOtp && (
                        <div className="text-[11px] text-amber-700">
                          Dev OTP: <strong className="font-mono">{emailDevOtp}</strong>
                        </div>
                      )}
                      <div className="flex gap-2">
                        <input
                          type="text"
                          maxLength={6}
                          value={emailOtpCode}
                          onChange={(e) =>
                            setEmailOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                          }
                          placeholder="6-digit OTP"
                          className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-mono"
                        />
                        <button
                          type="button"
                          onClick={handleVerifyEmailOtp}
                          disabled={emailBusy}
                          className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold"
                        >
                          Confirm
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* 3. WhatsApp Number + Verify WhatsApp */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    WhatsApp Number *
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1 flex items-center">
                      <MessageCircle className="w-4 h-4 text-emerald-600 absolute left-3" />
                      <input
                        type="tel"
                        maxLength={10}
                        value={whatsappNumber}
                        onChange={(e) => {
                          setWhatsappNumber(e.target.value.replace(/\D/g, '').slice(0, 10));
                          setWhatsappVerified(false);
                          setWhatsappOtpSent(false);
                        }}
                        placeholder="10-digit WhatsApp number"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        required
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleSendWhatsappOtp}
                      disabled={whatsappBusy || whatsappVerified}
                      className={`px-3.5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                        whatsappVerified
                          ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                          : 'bg-emerald-500 hover:bg-emerald-600 text-white'
                      }`}
                    >
                      {whatsappVerified
                        ? 'Verified ✓'
                        : whatsappBusy
                          ? 'Sending...'
                          : 'Verify WhatsApp'}
                    </button>
                  </div>

                  {whatsappOtpSent && !whatsappVerified && (
                    <div className="mt-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      {whatsappDevOtp && (
                        <div className="text-[11px] text-amber-700">
                          Dev OTP: <strong className="font-mono">{whatsappDevOtp}</strong>
                        </div>
                      )}
                      <div className="flex gap-2">
                        <input
                          type="text"
                          maxLength={6}
                          value={whatsappOtpCode}
                          onChange={(e) =>
                            setWhatsappOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                          }
                          placeholder="6-digit code"
                          className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-mono"
                        />
                        <button
                          type="button"
                          onClick={handleVerifyWhatsappOtp}
                          disabled={whatsappBusy}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold"
                        >
                          Confirm
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* 4. Alternate Mobile Number */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Alternate Mobile Number
                  </label>
                  <input
                    type="tel"
                    maxLength={10}
                    value={alternatePhone}
                    onChange={(e) => setAlternatePhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="Optional 10-digit number"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* 5. GST Invoice Radio */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                    Do you need a GST invoice?
                  </label>
                  <div className="flex items-center gap-6 pt-1">
                    <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                      <input
                        type="radio"
                        name="gstInvoice"
                        checked={needsGstInvoice === true}
                        onChange={() => setNeedsGstInvoice(true)}
                        className="text-blue-600 focus:ring-blue-500"
                      />
                      <span>Yes</span>
                    </label>
                    <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                      <input
                        type="radio"
                        name="gstInvoice"
                        checked={needsGstInvoice === false}
                        onChange={() => setNeedsGstInvoice(false)}
                        className="text-blue-600 focus:ring-blue-500"
                      />
                      <span>No</span>
                    </label>
                  </div>
                </div>

                {needsGstInvoice && (
                  <>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        Company / Billing Name
                      </label>
                      <input
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="Registered business name"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        GSTIN Number
                      </label>
                      <input
                        type="text"
                        maxLength={15}
                        value={gstin}
                        onChange={(e) => setGstin(e.target.value.toUpperCase())}
                        placeholder="e.g. 08AAAAA0000A1Z5"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </>
                )}

                {/* 6. Delivery Address */}
                <div className="md:col-span-2 pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-800 mb-3">
                    <MapPin className="w-4 h-4 text-blue-600" />
                    <span>Delivery Address *</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-3">
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Address Line *
                      </label>
                      <input
                        type="text"
                        value={addressLine}
                        onChange={(e) => setAddressLine(e.target.value)}
                        placeholder="House/Shop no, Street, Area, Landmark"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Pincode * {pincodeLoading && <span className="text-blue-600">(Looking up...)</span>}
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={pincode}
                        onChange={(e) => handlePincodeChange(e.target.value)}
                        placeholder="e.g. 302001"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">State *</label>
                      <input
                        type="text"
                        value={stateName}
                        onChange={(e) => setStateName(e.target.value)}
                        placeholder="State"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">City *</label>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="City"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* 7. Passwords */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Create Password *
                  </label>
                  <div className="relative flex items-center">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 8 chars, number + special char"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      className="absolute right-3 text-slate-400 hover:text-slate-700"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Confirm Password *
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={handleClear}
                  className="px-6 py-3 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-sm transition-colors"
                >
                  Clear
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-8 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 text-white font-bold text-sm shadow-md shadow-blue-600/20 flex items-center gap-2 transition-all disabled:opacity-60"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{submitting ? 'Submitting...' : 'Submit Application'}</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
