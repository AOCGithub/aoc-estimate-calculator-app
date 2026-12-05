import { sectionTitles } from './constants.js';

export function StepNavigation({ currentStep, hasArea, hasDescription, hasEstimate, onNavigate, contentOnly = false, onShowContent }) {
  const unavailable = index => (index > 0 && !hasArea) || (index > 1 && !hasDescription) || (index === 7 && !hasEstimate);
  return (
    <nav id="sections" aria-label="Calculator sections">
      <div className="section-picker">
        <label htmlFor="section-picker">{contentOnly ? 'Content Only' : `Section ${currentStep} of ${sectionTitles.length}`}</label>
        <select
          id="section-picker"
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
        <span aria-hidden="true">i</span><span>Content Only</span>
      </button>
    </nav>
  );
}
