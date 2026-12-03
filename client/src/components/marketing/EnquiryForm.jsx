import { useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { api } from '../../services/api';
import Button from '../ui/Button';
import { Input, Select, Textarea } from '../ui/FormControls';
import { TAPE_CATEGORIES } from '../../data/marketingContent';
import { useToast } from '../ui/Toast';

export default function EnquiryForm({ defaultProduct = '' }) {
  const toast = useToast();
  const [form, setForm] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    productInterest: defaultProduct,
    message: '',
    website: '', // honeypot
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      next.name = 'Please enter your full name.';
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid work email.';
    }
    if (!form.message.trim() || form.message.trim().length < 10) {
      next.message = 'Please share your application or volume requirement (min 10 chars).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await api.createEnquiry(form);
      setSubmitted(true);
      toast.success(res.message || 'Enquiry submitted successfully.');
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      toast.error(err.message || 'Could not submit enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
        <h3 className="mt-3 font-display text-xl font-bold text-slate-900">
          Enquiry Received by Motobond Industries
        </h3>
        <p className="mt-2 text-sm text-slate-600">
          Thank you, <strong>{form.name}</strong>. Our automotive applications engineer will reply to{' '}
          <strong>{form.email}</strong> within one business day.
        </p>
        <Button
          className="mt-6"
          variant="secondary"
          onClick={() => {
            setSubmitted(false);
            setForm({
              name: '',
              company: '',
              email: '',
              phone: '',
              productInterest: '',
              message: '',
              website: '',
            });
          }}
        >
          Send Another Enquiry
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {/* Honeypot spam trap — hidden from real users */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="mb-website-hp">Website</label>
        <input
          id="mb-website-hp"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(e) => setForm((p) => ({ ...p, website: e.target.value }))}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Full Name"
          required
          placeholder="e.g. Siddharth Menon"
          value={form.name}
          onChange={(e) => {
            setForm((p) => ({ ...p, name: e.target.value }));
            setErrors((p) => ({ ...p, name: undefined }));
          }}
          error={errors.name}
        />
        <Input
          label="Company / Plant Name"
          placeholder="e.g. Apex Auto Components Ltd."
          value={form.company}
          onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))}
          error={errors.company}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Work Email"
          required
          type="email"
          placeholder="name@company.in"
          value={form.email}
          onChange={(e) => {
            setForm((p) => ({ ...p, email: e.target.value }));
            setErrors((p) => ({ ...p, email: undefined }));
          }}
          error={errors.email}
        />
        <Input
          label="Phone Number"
          type="tel"
          placeholder="+91 98200 12345"
          value={form.phone}
          onChange={(e) => {
            setForm((p) => ({ ...p, phone: e.target.value }));
            setErrors((p) => ({ ...p, phone: undefined }));
          }}
          error={errors.phone}
        />
      </div>

      <Select
        label="Tape Category / Product Interest"
        value={form.productInterest}
        onChange={(e) => setForm((p) => ({ ...p, productInterest: e.target.value }))}
      >
        <option value="">Select tape category or general enquiry</option>
        {TAPE_CATEGORIES.map((c) => (
          <option key={c.code} value={c.name}>
            {c.name} ({c.thicknessRange})
          </option>
        ))}
        <option value="Custom Slitting / Cut-to-Length">Custom Slitting / Cut-to-Length</option>
      </Select>

      <Textarea
        label="Application & Quantity Requirements"
        required
        rows={4}
        placeholder="Tell us the substrate, width (mm), roll length, or estimated monthly metres required..."
        value={form.message}
        onChange={(e) => {
          setForm((p) => ({ ...p, message: e.target.value }));
          setErrors((p) => ({ ...p, message: undefined }));
        }}
        error={errors.message}
      />

      <Button type="submit" loading={submitting} size="lg" className="w-full sm:w-auto">
        <Send className="h-4 w-4" />
        Submit B2B Enquiry
      </Button>
    </form>
  );
}
