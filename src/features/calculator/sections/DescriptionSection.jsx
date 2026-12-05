import { useEffect, useRef, useState } from 'react';
import { useLiveDictation } from '../../description/useLiveDictation.js';
import { useDescriptionCorrection } from '../../description/useDescriptionCorrection.js';
import { VoiceInput } from '../../description/VoiceInput.jsx';
import { categoryExamples } from '../examples.mjs';

const organizingMessages = [
  'Reading the work and outcome you described.',
  'Matching the details to relevant questions.',
  'Preparing editable answers for your review.',
  'Finishing the suggested form details.',
];

export function DescriptionSection({ state, area, onDescriptionChange, onLoadExample, onOrganize }) {
  const [organizingStage, setOrganizingStage] = useState(0);
  const [composing, setComposing] = useState(false);
  const [inputSource, setInputSource] = useState('typed');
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
      <h2>Tell us what you want to improve.</h2>
      <p>{area.prompt}</p>
      <p className="field-help">
        Include apps, people, teams, frequency, volume, rules, exceptions, and the desired outcome when known. Skip anything you do not know.
      </p>
      {categoryExamples[state.area] && <div className="description-example">
        <button id="load-example" type="button" disabled={busy} onClick={onLoadExample}>
          Use our {categoryExamples[state.area].label} example
        </button>
        <p className="helper">Loads an editable sample description and matching answers, including sample time and cost details. Or describe your own process below.</p>
      </div>}
      <label htmlFor="description">What happens today, and what should happen instead?</label>
      <textarea
        id="description"
        ref={textareaRef}
        maxLength="18000"
        minLength="30"
        required
        spellCheck
        autoCorrect="on"
        autoCapitalize="sentences"
        placeholder={area.prompt}
        value={state.description}
        readOnly={busy}
        aria-invalid={Boolean(state.analysisError) && state.description.trim().length < 30}
        aria-describedby={state.working ? 'organizing-status' : 'description-help voice-help'}
        onChange={(event) => { setInputSource('typed'); onDescriptionChange(event.target.value); }}
        onCompositionStart={() => setComposing(true)}
        onCompositionEnd={() => setComposing(false)}
      />
      {correction.ready && <div className="description-correction">
        <label className="correction-toggle"><input type="checkbox" checked={correction.enabled} disabled={busy}
          onChange={event => correction.toggle(event.target.checked)} /> Auto-correct spelling and punctuation</label>
        <small>OpenAI checks spelling and commas after you pause or stop speaking. Unclear wording needs your review.</small>
        <div className="helper" role="status">{correction.checking ? 'Checking spelling and punctuation…' : correction.message}
          {correction.canUndo && <button type="button" className="correction-undo" disabled={busy} onClick={correction.undo}>Undo correction</button>}
        </div>
        {correction.review.map((item, index) => <p className="helper" key={index}>Please check “{item.before}” — possibly “{item.after}”.
          <button type="button" className="correction-undo" disabled={busy} onClick={() => correction.applySuggestion(item)}
            aria-label={`Use suggested wording: ${item.after}`}>Use suggestion</button>
        </p>)}
      </div>}
      <VoiceInput voice={voice} disabled={state.working || (!voice.active && state.description.length >= 18000)} />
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
      <div className="actions description-actions">
        <button
          type="button"
          className="primary"
          disabled={busy}
          aria-busy={state.working}
          onClick={onOrganize}
        >
          {state.working ? 'Preparing your answers…' : 'Continue →'}
        </button>
      </div>
      <p id="description-help" className={`helper ${state.analysisError ? 'error' : ''}`} role="status">
        {state.analysisError || (state.analysis
          ? 'Your previous answers are loaded. After editing, select Continue to update the suggested answers.'
          : 'Describe your process in at least 30 characters. We’ll organize it into editable answers for you to review.')}
      </p>
    </>
  );
}
