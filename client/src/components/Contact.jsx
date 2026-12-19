import { useState } from 'react';
import { useApp } from '../context.jsx';
import { SectionHeading } from './Experience.jsx';

const EMPTY = { name: '', email: '', message: '', website: '' };

export default function Contact() {
  const { cv, toast } = useApp();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error

  const update = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    setErrors({});
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, version: cv.version }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrors(data.errors || { form: 'Something went wrong.' });
        setStatus('error');
        return;
      }
      setStatus('sent');
      toast('Message sent — thank you!', '✉️');
      setForm(EMPTY);
    } catch {
      setErrors({ form: 'Could not reach the server. Please email me directly.' });
      setStatus('error');
    }
  };

  return (
    <section id="contact" className="section">
      <div className="container">
        <SectionHeading eyebrow="Let's talk" title="Contact" />
        <div className="contact">
          <div className="contact__info reveal">
            <p className="lead">
              {cv.contactLead}
            </p>
            <a className="contact__row" href={`mailto:${cv.email}`}>
              <span className="label">Email</span>{cv.email}
            </a>
            <a className="contact__row" href={`tel:${cv.phone.replace(/\s/g, '')}`}>
              <span className="label">Phone</span>{cv.phone}
            </a>
            {cv.github && (
              <a className="contact__row" href={cv.github} target="_blank" rel="noreferrer">
                <span className="label">GitHub</span>{cv.github.replace('https://', '')}
              </a>
            )}
            <div className="contact__row">
              <span className="label">Location</span>{cv.location}
            </div>
          </div>

          <form className="card form reveal" onSubmit={submit} noValidate>
            {status === 'sent' ? (
              <div className="form__success">
                <span className="big-check">✓</span>
                <h3>Message sent</h3>
                <p className="muted">Thanks, I'll get back to you soon.</p>
                <button type="button" className="btn btn--ghost" onClick={() => setStatus('idle')}>Send another</button>
              </div>
            ) : (
              <>
                <Field label="Name" error={errors.name}>
                  <input name="name" value={form.name} onChange={update} autoComplete="name" required />
                </Field>
                <Field label="Email" error={errors.email}>
                  <input name="email" type="email" value={form.email} onChange={update} autoComplete="email" required />
                </Field>
                <Field label="Message" error={errors.message}>
                  <textarea name="message" rows="5" value={form.message} onChange={update} required />
                </Field>
                {/* Honeypot for bots: hidden from people */}
                <input className="hp" name="website" value={form.website} onChange={update} tabIndex="-1" autoComplete="off" aria-hidden="true" />
                {errors.form && <p className="form__error">{errors.form}</p>}
                <button className="btn btn--block" disabled={status === 'sending'}>
                  {status === 'sending' ? 'Sending…' : 'Send message'}
                </button>
              </>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}

function Field({ label, error, children }) {
  return (
    <label className={`field ${error ? 'field--error' : ''}`}>
      <span>{label}</span>
      {children}
      {error && <small>{error}</small>}
    </label>
  );
}
