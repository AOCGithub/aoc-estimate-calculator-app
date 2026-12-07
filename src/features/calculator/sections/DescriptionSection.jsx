import { useEffect, useRef, useState } from 'react';
import { useLiveDictation } from '../../description/useLiveDictation.js';
import { useDescriptionCorrection } from '../../description/useDescriptionCorrection.js';
import { VoiceInput } from '../../description/VoiceInput.jsx';
import { processPrompts } from '../copy.mjs';
import { categoryExamples } from '../examples.mjs';
import { InfoTooltip } from '../../../components/InfoTooltip.jsx';
import { Icon } from '../../../components/Icon.jsx';

const organizingMessages = [
  'Reading the work and outcome you described.',
  'Matching the details to relevant questions.',
  'Preparing editable answers for your review.',
  'Finishing the suggested form details.',
];

export function DescriptionSection({ state, area, onDescriptionChange, onLoadExample, onOrganize, onBack }) {
  const [organizingStage, setOrganizingStage] = useState(0);
  const [composing, setComposing] = useState(false);
  const [inputSource, setInputSource] = useState('typed');
  const [exampleOpen, setExampleOpen] = useState(false);
  const textareaRef = useRef(null);
  const voice = useLiveDictation({ description: state.description, area: state.area, onChange: text => {
    setInputSource('voice');
    onDescriptionChange(text);
  } });
  const busy = state.working || voice.active;
  const correction = useDescriptionCorrection({ description: state.description, area: state.area,
    source: inputSource, blocked: busy || composing || Boolean(state.exampleId), onChange: onDescriptionChange, textareaRef });

  useEffect(() => {
    if (!state.working) {
      setOrganizingStage(0);
      return undefined;
    }

    const interval = window.setInterval(() => {
      setOrganizingStage((current) => Math.min(current + 1, organizingMessages.length - 1));
    }, 1800);
    return () => window.clearInterval(interval);
  }, [state.working]);

  return (
    <>
      <div className="description-fields process-description-section">
      <details className="process-speaking-intro process-help-disclosure">
        <summary><span><h2>Speak Instead of Type</h2><span className="process-help-preview">Explain your process naturally. We'll help organize the details.</span></span><Icon name="chevron-down" size={20} /></summary>
        <div className="process-help-body">
        <p>One of the most useful habits when working with AI is speaking rather than typing. Throughout your AI journey, we'll need information about your business, processes and how your team works. Dictation makes sharing that information faster and easier.</p>
        <p>Simply explain the process as if you were talking to one of our team members. Don't worry about grammar, formatting or organizing your thoughts perfectly.</p>
        <p>We'll use your description to automatically pre-fill relevant fields throughout the calculator, saving you time and reducing the number of questions you'll need to answer manually.</p>
        </div>
      </details>
      <details className="process-description-guidance process-help-disclosure">
        <summary><span><h3>What should you tell us?</h3><span className="process-help-preview">How it works today and what you want to improve.</span></span><Icon name="chevron-down" size={20} /></summary>
        <div className="process-help-body">
        <ul>
          <li>How the process works today.</li>
          <li>Who is involved and what they do.</li>
          <li>Which applications, documents or data are used.</li>
          <li>What takes the most time or creates difficulties.</li>
          <li>What you would like to improve or automate.</li>
        </ul>
        <p>The more detail you provide, the better we can estimate the work involved.</p>
        {state.area==='area4' && <p className="helper">Payroll processing is outside this service.</p>}
        </div>
      </details>
      <VoiceInput voice={voice} disabled={state.working || (!voice.active && state.description.length >= 18000)} />
      <div className="process-description-heading">
        <label htmlFor="description">Your Process Description</label>
        {categoryExamples[state.area] && <button type="button" className="process-example-toggle" disabled={busy}
          aria-expanded={exampleOpen} aria-controls="process-example-preview" onClick={() => setExampleOpen(open => !open)}>
          {exampleOpen ? 'Hide Example' : 'View Example'}
        </button>}
      </div>
      {exampleOpen && categoryExamples[state.area] && <div id="process-example-preview" className="process-example-preview">
        <h3>{categoryExamples[state.area].label} example</h3>
        <p>{categoryExamples[state.area].description}</p>
        <button id="load-example" type="button" disabled={busy} onClick={onLoadExample}>Use this example</button>
        <p className="helper">Loads sample answers for this business area. Review and edit them to match your process.</p>
      </div>}
      <textarea
        id="description"
        ref={textareaRef}
        rows={12}
        maxLength="18000"
        minLength="30"
        required
        spellCheck
        autoCorrect="on"
        autoCapitalize="sentences"
        placeholder="Type your description here or use dictation above…"
        value={state.description}
        readOnly={busy}
        aria-invalid={Boolean(state.analysisError) && state.description.trim().length < 30}
        aria-describedby={state.working ? 'organizing-status' : 'description-help voice-help'}
        onChange={(event) => { setInputSource('typed'); onDescriptionChange(event.target.value); }}
        onCompositionStart={() => setComposing(true)}
        onCompositionEnd={() => setComposing(false)}
      />
      <div className="description-character-count"><span>{processPrompts[state.area]}</span><span>{state.description.length.toLocaleString()} / 18,000</span></div>
      {correction.ready && <div className="description-correction">
        <label className="correction-toggle"><input type="checkbox" checked={correction.enabled} disabled={busy}
          onChange={event => correction.toggle(event.target.checked)} /> Auto-correct spelling and punctuation</label>
        <InfoTooltip label="Auto-correct">OpenAI checks spelling and punctuation after you pause. Review any unclear wording.</InfoTooltip>
        {(correction.checking || correction.message || correction.canUndo) && <div className="helper" role="status">{correction.checking ? 'Checking spelling and punctuation…' : correction.message}
          {correction.canUndo && <button type="button" className="correction-undo" disabled={busy} onClick={correction.undo}>Undo correction</button>}
        </div>}
        {correction.review.map((item, index) => <p className="helper" key={index}>Please check “{item.before}” — possibly “{item.after}”.
          <button type="button" className="correction-undo" disabled={busy} onClick={() => correction.applySuggestion(item)}
            aria-label={`Use suggested wording: ${item.after}`}>Use suggestion</button>
        </p>)}
      </div>}
      <p className="helper process-review-note">Review your description, particularly names, numbers and application names, before continuing.</p>
      {state.working && (
        <div
          id="organizing-status"
          className="organizing-status"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          <span className="organizing-status__spinner" aria-hidden="true" />
          <div>
            <strong>Organizing your description…</strong>
            <p key={organizingStage} className="organizing-status__message">
              {organizingMessages[organizingStage]}
            </p>
            <small>Your description is preserved while the editable answers are prepared.</small>
          </div>
        </div>
      )}
      </div>
      <div className="calculator-shared-notices"><p><Icon name="shield" size={16} />Do not enter passwords or private customer records.</p><p><Icon name="info" size={16} />All figures are preliminary planning estimates, not final quotations.</p></div>
      <div className="actions description-actions">
        <button type="button" disabled={busy} onClick={onBack}><Icon name="arrow-left" size={16} /> Back</button>
        <button
          type="button"
          className="primary"
          disabled={busy}
          aria-busy={state.working}
          onClick={onOrganize}
        >
          {state.working ? 'Preparing your answers…' : <>Continue <Icon name="arrow-right" size={16} /></>}
        </button>
      </div>
      <p hidden={!state.analysisError} id="description-help" className={`helper ${state.analysisError ? 'error' : ''}`} role="status">{state.analysisError || ''}</p>
    </>
  );
}
