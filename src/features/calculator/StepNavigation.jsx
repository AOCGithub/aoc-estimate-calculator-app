import { sectionTitles } from './constants.js';

export function StepNavigation({ currentStep, hasArea, hasDescription, hasEstimate, onNavigate, contentOnly = false, onShowContent, navId = 'sections' }) {
  const unavailable = index => (index > 0 && !hasArea) || (index > 1 && !hasDescription) || (index === 7 && !hasEstimate);
  return (
    <nav id={navId} data-calculator-nav aria-label="Calculator sections">
      <div className="section-picker">
        <label htmlFor={`${navId}-picker`}>{contentOnly ? 'Content Only' : `Section ${currentStep} of ${sectionTitles.length}`}</label>
        <select
          id={`${navId}-picker`}
          value={contentOnly ? 'content-only' : currentStep}
          onChange={(event) => event.target.value === 'content-only' ? onShowContent() : onNavigate(Number(event.target.value))}
        >
          {sectionTitles.map((title, index) => (
            <option key={title} value={index + 1} disabled={unavailable(index)}>
              {index + 1}. {title}
            </option>
          ))}
          <option value="content-only">Content Only</option>
        </select>
      </div>
      {sectionTitles.map((title, index) => {
        const step = index + 1;
        return (
          <button
            key={title}
            type="button"
            className={!contentOnly && currentStep === step ? 'active' : ''}
            disabled={unavailable(index)}
            aria-current={!contentOnly && currentStep === step ? 'step' : undefined}
            onClick={() => onNavigate(step)}
          >
            <span>{step}</span>
            <span>{title}</span>
          </button>
        );
      })}
      <button type="button" className={`content-only-tab ${contentOnly ? 'active' : ''}`} aria-current={contentOnly ? 'page' : undefined} onClick={onShowContent}>
        <span aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 3h9l5 5v13H5V3Zm9 0v5h5M8 12h8m-8 4h6" /></svg></span><span>Content Only<small>Saved website copy</small></span>
      </button>
    </nav>
  );
}
