import { Icon } from '../../components/Icon.jsx';
export function StepActions({ step, hasArea, onBack, onNext, onCalculate, calculating = false }) {
  return (
    <div className="actions">
      {step > 1 && <button type="button" onClick={onBack}><Icon name="arrow-left" size={16} /> Back</button>}
      {step < 7 ? (
        <button
          type="button"
          className="primary"
          disabled={step === 1 && !hasArea}
          onClick={onNext}
        >
          {step === 1 ? 'Describe Your Process' : step === 6 ? 'View your estimate' : 'Continue'} <Icon name="arrow-right" size={16} />
        </button>
      ) : (
        <button type="button" className="primary" onClick={onCalculate} disabled={calculating}>
          {calculating ? 'Calculating…' : 'Confirm details & calculate →'}
        </button>
      )}
    </div>
  );
}
