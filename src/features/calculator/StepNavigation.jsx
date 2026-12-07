import { Icon } from '../../components/Icon.jsx';
import { sectionTitles } from './section-titles.mjs';

export function StepNavigation({ currentStep, hasArea, hasDescription, hasEstimate, onNavigate, contentOnly = false, onShowContent, navId = 'sections', titles = sectionTitles, isUnavailable }) {
  const unavailable = index => isUnavailable ? isUnavailable(index) : (index > 0 && !hasArea) || (index > 1 && !hasDescription) || (index === 7 && !hasEstimate);
  return (
    <nav id={navId} data-calculator-nav aria-label="Calculator sections">
      <div className="section-picker">
        <label htmlFor={`${navId}-picker`}>{contentOnly ? 'How it works' : `Section ${currentStep} of ${titles.length}`}</label>
        <select
          id={`${navId}-picker`}
          value={contentOnly ? 'content-only' : currentStep}
          onChange={(event) => event.target.value === 'content-only' ? onShowContent() : onNavigate(Number(event.target.value))}
        >
          <option value="content-only">How it works</option>
          {titles.map((title, index) => (
            <option key={title} value={index + 1} disabled={unavailable(index)}>
              {index + 1}. {title}
            </option>
          ))}
        </select>
      </div>
      <div className="content-only-section"><button type="button" className={`content-only-tab ${contentOnly ? 'active' : ''}`} aria-current={contentOnly ? 'page' : undefined} onClick={onShowContent}>
        <span aria-hidden="true"><Icon name="content" size={16} /></span><span>How it works<small>Before you start</small></span>
      </button></div>
      {titles.map((title, index) => {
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
            <span>{step < currentStep ? <Icon name="check" size={16} strokeWidth={3} /> : step}</span>
            <span>{title}</span>
          </button>
        );
      })}

    </nav>
  );
}
