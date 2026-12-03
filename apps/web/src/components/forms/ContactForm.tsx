import { useEffect, useState } from 'react';
import type { ComponentProps } from 'react';
import { siteConfig } from '../../data/site';
import { ApiClientError, submitEnquiry } from '../../lib/api';
import { DEFAULT_ENQUIRY_SOURCE } from '../../lib/constants';
import { normalizePhoneInput, parseOptionalQuantity } from '../../lib/formatters';

interface ContactFormProps {
  initialService?: string;
  theme?: 'light' | 'dark';
}

export default function ContactForm({
  initialService = '',
  theme = 'light',
}: ContactFormProps) {
  const [selectedService, setSelectedService] = useState(initialService);
  const [message, setMessage] = useState('');
  const [artworkFileId, setArtworkFileId] = useState<string | undefined>(undefined);
  const [status, setStatus] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const serviceParam = params.get('service')?.trim();
    const gradeParam = params.get('grade')?.trim();
    const artworkParam = params.get('artworkId')?.trim();
    if (serviceParam) {
      const matched = siteConfig.serviceOptions.find(
        (opt) => opt.toLowerCase() === serviceParam.toLowerCase(),
      );
      setSelectedService(matched ?? serviceParam);
    }
    if (gradeParam) {
      setMessage(`Interested specification: ${gradeParam}\nQuantity: `);
    }
    if (artworkParam) {
      setArtworkFileId(artworkParam);
    }
  }, []);

  const handleSubmit: NonNullable<ComponentProps<'form'>['onSubmit']> = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    const name = String(data.get('name') ?? '').trim();
    const phone = normalizePhoneInput(String(data.get('phone') ?? ''));
    const email = String(data.get('email') ?? '').trim();
    const service = String(data.get('service') ?? '').trim();
    const quantity = parseOptionalQuantity(data.get('quantity'));
    const message = String(data.get('message') ?? '').trim();

    if (!name || !phone || !email || !quantity || !service || !message) {
      setState('error');
      setStatus('Please fill in your name, phone number, email, quantity, service, and project details.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setState('error');
      setStatus('Please provide a valid email address.');
      return;
    }

    const digitsOnly = phone.replace(/\D/g, '');
    if (digitsOnly.length < 7 || digitsOnly.length > 15) {
      setState('error');
      setStatus('Please provide a valid phone or WhatsApp number.');
      return;
    }

    setState('sending');
    setStatus('Submitting your enquiry…');

    try {
      const result = await submitEnquiry({
        name,
        phone,
        email,
        service,
        quantity,
        message,
        ...(artworkFileId ? { artworkFileId } : {}),
        source: DEFAULT_ENQUIRY_SOURCE,
      });

      setState('success');
      setStatus(
        result.message ||
          'Thank you — your enquiry has been received. We will get back to you shortly.',
      );
      form.reset();
      setSelectedService('');
      setMessage('');
      setArtworkFileId(undefined);
    } catch (error) {
      setState('error');
      if (error instanceof ApiClientError) {
        setStatus(error.message);
      } else {
        setStatus('Something went wrong while sending your enquiry. Please try again.');
      }
    }
  };

  return (
    <form
      className={`form-panel ${theme === 'dark' ? 'form-panel--dark' : ''}`}
      onSubmit={handleSubmit}
      noValidate
    >
      <div className="form-grid">
        <div className="form-field">
          <label htmlFor={`contact-name-${theme}`}>Your name *</label>
          <input
            id={`contact-name-${theme}`}
            name="name"
            autoComplete="name"
            placeholder="Full name"
            maxLength={120}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor={`contact-phone-${theme}`}>Phone / WhatsApp *</label>
          <input
            id={`contact-phone-${theme}`}
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="10-digit mobile number"
            maxLength={30}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor={`contact-email-${theme}`}>Email *</label>
          <input
            id={`contact-email-${theme}`}
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            maxLength={160}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor={`contact-quantity-${theme}`}>Quantity *</label>
          <input
            id={`contact-quantity-${theme}`}
            name="quantity"
            type="number"
            min={1}
            max={10000000}
            step={1}
            placeholder="e.g. 500"
            required
          />
        </div>

        <div className="form-field form-field--full">
          <label htmlFor={`contact-service-${theme}`}>What do you need? *</label>
          <select
            id={`contact-service-${theme}`}
            name="service"
            value={selectedService}
            onChange={(e) => setSelectedService(e.target.value)}
            required
          >
            <option value="" disabled>
              Select a service
            </option>
            {siteConfig.serviceOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
            {selectedService && !siteConfig.serviceOptions.includes(selectedService) && (
              <option value={selectedService}>{selectedService}</option>
            )}
          </select>
        </div>

        <div className="form-field form-field--full">
          <label htmlFor={`contact-message-${theme}`}>What are we making? *</label>
          <textarea
            id={`contact-message-${theme}`}
            name="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Quantity, size, paper stock, packaging format, deadline or anything else we should know…"
            maxLength={2000}
            required
          ></textarea>
        </div>
      </div>

      <button
        className={`mt-5 w-full pill-btn ${
          theme === 'dark' ? 'pill-btn--orange' : 'pill-btn--ink-solid'
        }`}
        type="submit"
        disabled={state === 'sending'}
      >
        <span>{state === 'sending' ? 'Sending enquiry…' : 'Send the brief'}</span>
        <span aria-hidden="true">→</span>
      </button>

      <p className={`form-status ${state}`} role="status" aria-live="polite">
        {status}
      </p>
    </form>
  );
}
