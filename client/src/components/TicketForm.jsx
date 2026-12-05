import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import { getErrorMessage, getFieldErrors } from '../api/client';

const messages = {
  title: 'Title must be between 5 and 120 characters.',
  description: 'Description must be between 10 and 2,000 characters.',
  priority: 'Choose a valid priority.',
};
export default function TicketForm({
  initialValues = { title: '', description: '', priority: 'Medium' },
  onSubmit,
  submitLabel = 'Submit ticket',
  heading,
  subtitle,
}) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);
  function validate() {
    const next = {};
    if (values.title.trim().length < 5 || values.title.trim().length > 120)
      next.title = messages.title;
    if (values.description.trim().length < 10 || values.description.trim().length > 2000)
      next.description = messages.description;
    if (!['Low', 'Medium', 'High'].includes(values.priority)) next.priority = messages.priority;
    return next;
  }
  async function handleSubmit(event) {
    event.preventDefault();
    const next = validate();
    setErrors(next);
    setServerError('');
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      await onSubmit({
        title: values.title.trim(),
        description: values.description.trim(),
        priority: values.priority,
      });
    } catch (error) {
      const serverFields = Object.fromEntries(
        getFieldErrors(error).map((item) => [item.field, item.message]),
      );
      setErrors(serverFields);
      setServerError(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }
  function change(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: '' }));
    setServerError('');
  }
  return (
    <section className="form-page">
      <Link className="back-link" to="/dashboard">
        <ArrowLeft size={16} /> Back to tickets
      </Link>
      <div className="form-heading">
        <span className="eyebrow">Support request</span>
        <h1>{heading}</h1>
        <p>{subtitle}</p>
      </div>
      <form className="panel ticket-form" onSubmit={handleSubmit} noValidate>
        {serverError && (
          <div className="form-server-error" role="alert">
            {serverError}
          </div>
        )}
        <div className="field">
          <label htmlFor="ticket-title">
            Subject <span className="required">*</span>
          </label>
          <input
            id="ticket-title"
            autoFocus
            value={values.title}
            onChange={(event) => change('title', event.target.value)}
            placeholder="A short summary of your issue"
            maxLength={120}
            aria-invalid={!!errors.title}
            aria-describedby={errors.title ? 'title-error' : 'title-hint'}
          />
          <div className="field-hint-row">
            <small id="title-hint">Keep it clear and specific.</small>
            <small>{values.title.length}/120</small>
          </div>
          {errors.title && (
            <small className="field-error" id="title-error">
              {errors.title}
            </small>
          )}
        </div>
        <div className="field">
          <label htmlFor="ticket-description">
            Description <span className="required">*</span>
          </label>
          <textarea
            id="ticket-description"
            value={values.description}
            onChange={(event) => change('description', event.target.value)}
            placeholder="Tell us what happened and what you expected instead…"
            rows={7}
            maxLength={2000}
            aria-invalid={!!errors.description}
            aria-describedby={errors.description ? 'description-error' : 'description-hint'}
          />
          <div className="field-hint-row">
            <small id="description-hint">Add details to help us resolve this faster.</small>
            <small>{values.description.length}/2000</small>
          </div>
          {errors.description && (
            <small className="field-error" id="description-error">
              {errors.description}
            </small>
          )}
        </div>
        <div className="field field-priority">
          <label htmlFor="ticket-priority">Priority</label>
          <select
            id="ticket-priority"
            value={values.priority}
            onChange={(event) => change('priority', event.target.value)}
          >
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
          <small className="field-hint">Choose how urgent this request is.</small>
        </div>
        <div className="form-actions">
          <Link className="button button-secondary" to="/dashboard">
            Cancel
          </Link>
          <button className="button button-primary" type="submit" disabled={busy}>
            {busy ? (
              'Saving…'
            ) : (
              <>
                <Send size={16} />
                {submitLabel}
              </>
            )}
          </button>
        </div>
      </form>
      <p className="form-footnote">
        Your request is private and visible only to you and the support team.
      </p>
    </section>
  );
}
