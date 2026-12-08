import { useState } from 'react';
import { ArrowRight, Check, ChevronDown, AlertCircle } from 'lucide-react';
import { LegacyAccessGate } from './LegacyAccessGate.jsx';
import { ClientProfileReview } from '../profiles/ClientProfileReview.jsx';
import { RecaptchaNotice } from './RecaptchaNotice.jsx';
import { RecaptchaCheckbox } from './RecaptchaCheckbox.jsx';
import './shared-access.css';

const reasons = [
  ['Prevent Spam & Misuse', 'Every estimate uses resources that cost us money to operate. This access step and security check help prevent spam, bots and automated misuse, keeping our estimators available for qualified businesses.'],
  ['Save Time on Future Estimates', 'Planning more than one project? Choose to save your calculator answers and estimates so you can review and reuse them for future estimates.'],
];
const privacy = [
  ['Encrypted connection', 'Information sent through the estimator is protected using HTTPS.'],
  ['Restricted storage', 'Saved information is stored in a database with access controls.'],
  ['Spam protection', 'CAPTCHA and request limits help prevent automated misuse.'],
  ['Protected access', 'If you choose to save, a secure browser cookie lets this browser retrieve your saved information for 30 days.'],
];
const nav = [['Home', 'https://alwaysopencommerce.com/'], ['Pricing', 'https://alwaysopencommerce.com/pricing/'], ['Contact Us', 'https://alwaysopencommerce.com/contact-us/']];
const commitments = ['No remarketing', 'No emails from us', 'No selling your information', 'Optional saving'];

function SharedGate({ access, profiles }) {
  const [profile, setProfile] = useState({ name: '', businessEmail: '', company: '', website: '', role: '' });
  const [saveData, setSaveData] = useState(false);
  const [reuseConfirmed, setReuseConfirmed] = useState(false);
  const [errors, setErrors] = useState({});
  const [open, setOpen] = useState(false);
  const busy = access.working || profiles.working;
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const next = {};
    if (profile.name.trim().length < 2) next.name = 'Enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(profile.businessEmail.trim())) next.businessEmail = 'Enter a valid email address.';
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) { document.getElementById('access-' + first)?.focus(); return; }
    const outcome = await access.verify({ ...profile, saveData },
      async () => !saveData || !profiles.enabled || await profiles.save(profile, reuseConfirmed));
    if (outcome?.ok) profiles.cancelReview?.();
  }
  return <div className="estimator-shell shared-access">
    <header className="shared-access-header"><div>
      <a className="gate-logo" href={nav[0][1]} aria-label="Always Open Commerce home"><img src="/aoc-logo-white.png" alt="Always Open Commerce" width="1908" height="301" /></a>
      <nav aria-label="Always Open Commerce website"><ul>{nav.map(([label, href]) => <li key={label}><a href={href}>{label}</a></li>)}</ul></nav>
    </div></header>
    <main className="shared-access-main">
      <h1 className="gate-title">Free Project Estimator</h1>
      <div className="shared-access-columns">
      <section className="gate-explanation">
        <h2>Why We Ask</h2>
        <div className="gate-reasons">{reasons.map(([heading, body]) => <div className="gate-reason" key={heading}>
          <span className="gate-check-circle" aria-hidden="true"><Check size={16} strokeWidth={3} /></span>
          <div><h3>{heading}</h3><p>{body}</p></div>
        </div>)}</div>
        <div className="gate-privacy-callout">
          <h3>Your Information Is Not a Marketing or Sales Opportunity</h3>
          <ul className="gate-promises">{['We will not use your information for remarketing or sales, sell your email address or sell your information.', 'Using our estimators does not subscribe you to marketing emails.'].map(text => <li key={text}><Check size={16} strokeWidth={3} aria-hidden="true" /><span>{text}</span></li>)}</ul>
          <ul className="gate-commitments" aria-label="Plain-language commitments">{commitments.map(text => <li key={text}><span aria-hidden="true" />{text}</li>)}</ul>
        </div>
      </section>
      <form noValidate onSubmit={submit} aria-labelledby="gate-form-title" className="gate-form">
        <h2 id="gate-form-title">Your Business Details</h2>
        <p className="gate-intro">Enter your information to access our free service estimators. No payment, discovery call or video recording is required to get an estimate.</p>
        {Object.keys(errors).length > 0 && <p className="gate-error-summary" role="alert">Please fix {Object.keys(errors).length === 1 ? '1 item' : `${Object.keys(errors).length} items`} below to continue.</p>}
        <ClientProfileReview profiles={profiles} onReuse={() => {
          const reused = profiles.reuse(profile);
          if (reused) { setProfile(reused); setReuseConfirmed(true); }
        }} />
        <div className="gate-fields">{[['name', 'Your name', 'text', 'name', 'Jane Smith'], ['businessEmail', 'Business email', 'email', 'email', 'jane@example.com']].map(([id,label,type,auto,placeholder]) => <div className="gate-field" key={id}>
          <label htmlFor={'access-' + id}>{label}<span className="gate-required" aria-hidden="true">*</span></label>
          <input id={'access-' + id} name={id} type={type} autoComplete={auto} placeholder={placeholder} required disabled={busy} maxLength={id === 'name' ? 100 : 254}
            value={profile[id]} aria-invalid={errors[id] ? true : undefined} aria-describedby={errors[id] ? 'gate-' + id + '-error' : undefined}
            onChange={e => { setProfile(p => ({ ...p, [id]: e.target.value })); setErrors(previous => { const next = { ...previous }; delete next[id]; return next; }); }} />
          {errors[id] && <p className="gate-field-error" id={'gate-' + id + '-error'}><AlertCircle size={16} aria-hidden="true" />{errors[id]}</p>}
        </div>)}</div>
        <div className="gate-saving">
          <div className="gate-saving-box">
            <input id="access-save-data" name="saveData" type="checkbox" checked={saveData} disabled={busy || !access.savingAvailable || !profiles.enabled}
              aria-describedby="access-saving-help" onChange={e => setSaveData(e.target.checked)} />
            <div><label htmlFor="access-save-data">Save my calculator answers and estimates for future use.</label>
              <p id="access-saving-help">Optional. If unchecked, your calculator answers and estimates won’t be saved to AOC’s database.</p></div>
          </div>
          <p className="gate-retention">Saved information can be reused from this browser for 30 days.</p>
          {!access.savingAvailable && <p className="gate-field-error">Saving is currently unavailable. You can continue without saving calculator answers or estimates.</p>}
        </div>
        <div className="gate-security"><h3>Security Check</h3><RecaptchaCheckbox access={access} /><RecaptchaNotice enabled={access.recaptcha?.enabled} /></div>
        {access.error && <p className="gate-error-summary" role="alert">{access.error}</p>}
        <button type="submit" className="primary gate-submit" disabled={busy || !access.configured} aria-busy={busy}>
          {busy ? (access.checkingCaptcha ? 'Checking security…' : 'Checking details…') : <>Access Our Estimators<ArrowRight size={16} aria-hidden="true" /></>}
        </button>
        <section className="gate-disclosure">
          <h2><button type="button" aria-expanded={open} aria-controls="gate-privacy-content" onClick={() => setOpen(v => !v)}>
            <span><span>Access and Privacy</span>{!open && <span className="gate-disclosure-preview">How the estimators protect your information</span>}</span>
            <ChevronDown size={20} className={open ? 'gate-chevron-open' : ''} aria-hidden="true" />
          </button></h2>
          <div id="gate-privacy-content" hidden={!open}><ul>{privacy.map(([lead,body]) => <li key={lead}><strong>{lead}:</strong> {body}</li>)}</ul></div>
        </section>
      </form>
    </div></main>
  </div>;
}
export function AccessGate({access, profiles = {enabled:false,working:false}, ...props}) {
  return access.intakeOnly ? <SharedGate access={access} profiles={profiles} /> : <LegacyAccessGate access={access} profiles={profiles} {...props} />;
}
