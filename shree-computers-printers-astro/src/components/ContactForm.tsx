import { useState } from 'react';
import type { FormEvent } from 'react';

const API_URL = (import.meta as ImportMeta & { env: { VITE_API_URL?: string } }).env.VITE_API_URL?.replace(/\/$/, '');

export default function ContactForm() {
  const [status, setStatus] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: String(data.get('name') || '').trim(),
      phone: String(data.get('phone') || '').trim(),
      email: String(data.get('email') || '').trim(),
      service: String(data.get('service') || '').trim(),
      message: String(data.get('message') || '').trim(),
      source: 'Shree Computers & Printers website',
    };

    if (!payload.name || !payload.phone || !payload.service || !payload.message) {
      setState('error');
      setStatus('Please complete the required fields.');
      return;
    }
    if (!API_URL) {
      setState('error');
      setStatus('The enquiry API is not configured yet. Add VITE_API_URL in Vercel and make sure the backend has a POST /api/enquiries route.');
      return;
    }

    setState('sending');
    setStatus('Sending your enquiry…');
    try {
      const response = await fetch(`${API_URL}/api/enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'The enquiry could not be sent. Please try again.');
      setState('success');
      setStatus('Thanks — your enquiry has been received. We will get back to you.');
      form.reset();
    } catch (error) {
      setState('error');
      setStatus(error instanceof Error ? error.message : 'Something went wrong. Please try again.');
    }
  }

  return (
    <form className="form-panel" onSubmit={submit}>
      <div className="form-grid">
        <div className="form-field">
          <label htmlFor="contact-name">Your name *</label>
          <input id="contact-name" name="name" autoComplete="name" placeholder="Name" required />
        </div>
        <div className="form-field">
          <label htmlFor="contact-phone">Phone / WhatsApp *</label>
          <input id="contact-phone" name="phone" type="tel" autoComplete="tel" placeholder="10-digit mobile number" required />
        </div>
        <div className="form-field form-field--full">
          <label htmlFor="contact-email">Email (optional)</label>
          <input id="contact-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" />
        </div>
        <div className="form-field form-field--full">
          <label htmlFor="contact-service">What do you need? *</label>
          <select id="contact-service" name="service" defaultValue="" required>
            <option value="" disabled>Select a service</option>
            <option>Visiting cards</option>
            <option>Flyers & brochures</option>
            <option>Corporate gifting</option>
            <option>Packaging & labels</option>
            <option>Custom printing & stationery</option>
            <option>Something else</option>
          </select>
        </div>
        <div className="form-field form-field--full">
          <label htmlFor="contact-message">Tell us about your project *</label>
          <textarea id="contact-message" name="message" placeholder="Quantity, size, finish, deadline or anything else we should know…" required></textarea>
        </div>
      </div>
      <button className="button button--accent form-submit w-full" type="submit" disabled={state === 'sending'}>
        {state === 'sending' ? 'Sending…' : 'Send enquiry'} <span aria-hidden="true">↗</span>
      </button>
      <p className={`form-status ${state}`} role="status" aria-live="polite">{status}</p>
    </form>
  );
}
