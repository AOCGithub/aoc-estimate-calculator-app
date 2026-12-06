import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { calculateEstimate, estimatorBank } from '../../lib/domain.js';
import { normalizeAnswers } from '../../lib/format.js';
import { numericFields } from './constants.js';
import { firstStepIssue } from './validation.mjs';
import { scopeQuestions } from './scopeQuestions.js';
import { categoryExamples } from './examples.mjs';
import { mergeCompanyFacts } from '../../../shared/client-profile.mjs';

const createInitialState = (request = 0) => ({
  step: 1,
  area: '',
  description: '',
  answers: {},
  facts: {},
  profileSources: {},
  routes: [],
  routeOverrides: {},
  visible: [],
  manualVisible: [],
  removedScopeFields: [],
  analysis: null,
  confirmed: false,
  result: null,
  dirty: true,
  request,
  working: false,
  calculating: false,
  calculationSource: '',
  analysisError: '',
  systemScreeningError: '',
  navigationIssue: null,
  exampleId: '',
});

function markDirty(state) {
  return { ...state, dirty: true, confirmed: false, calculating: false };
}

const localAppAliases = [
  ['meta platforms', 'Meta Ads'],
  ['meta ads', 'Meta Ads'],
  ['facebook ads', 'Meta Ads'],
  ['google ads', 'Google Ads'],
  ['google workspace', 'Google Workspace'],
  ['microsoft 365', 'Microsoft 365'],
];

const scopeStopWords = new Set([
  'about', 'after', 'before', 'could', 'does', 'from', 'have', 'help', 'into', 'many',
  'other', 'process', 'should', 'that', 'their', 'there', 'these', 'this', 'through',
  'today', 'using', 'what', 'when', 'where', 'which', 'with', 'would', 'your',
]);

function scopeTokens(text) {
  return new Set(String(text || '').toLowerCase().match(/[a-z0-9]+/g)?.map((word) => {
    const aliases = {
      ads: 'advertis', advertising: 'advertis', advertised: 'advertis', campaigns: 'campaign',
      customers: 'customer', invoices: 'invoice', payments: 'payment', products: 'product',
      reports: 'report', suppliers: 'supplier', orders: 'order', platforms: 'platform',
    };
    if (aliases[word]) return aliases[word];
    if (word.length > 6 && word.endsWith('ing')) return word.slice(0, -3);
    if (word.length > 5 && word.endsWith('ed')) return word.slice(0, -2);
    if (word.length > 4 && word.endsWith('s')) return word.slice(0, -1);
    return word;
  }).filter((word) => word.length >= 3 && !scopeStopWords.has(word)) || []);
}

function tokenOverlap(left, right) {
  let score = 0;
  for (const token of left) if (right.has(token)) score += 1;
  return score;
}

function normalizePrefillValue(id, rawValue) {
  const value = String(rawValue).trim();
  const normalized = value.toLowerCase();
  const includes = (text) => normalized.includes(text);

  if (id === 'workspace_context') {
    if (includes('google workspace')) return 'google_workspace';
    if (includes('microsoft 365') || includes('office 365')) return 'microsoft_365';
    if (includes('no shared') || normalized === 'none') return 'none';
    if (includes('not sure') || includes('unknown')) return 'unknown';
    if (value) return 'other';
  }
  if (id === 'ai_account_context') {
    if (includes('chatgpt business') || includes('chatgpt enterprise')) return 'chatgpt_business';
    if (includes('chatgpt')) return 'chatgpt_personal';
    if (includes('claude team') || includes('claude enterprise')) return 'claude_team';
    if (includes('claude')) return 'claude_personal';
    if (includes('gemini')) return 'gemini';
    if (includes('none')) return 'none';
    if (includes('not sure') || includes('unknown')) return 'unknown';
    if (value) return 'other';
  }
  if (id === 'action_mode') {
    if (includes('automatic') || includes('within agreed limits')) return 'automatic';
    if (includes('after approval') || includes('approved')) return 'approved';
    if (includes('draft')) return 'draft';
  }
  if (id === 'consequential') {
    if (/^(yes|true)/.test(normalized)) return 'yes';
    if (/^(no|false)/.test(normalized)) return 'no';
  }
  if (id === 'cadence') {
    if (includes('hourly') || includes('every hour')) return 'hourly';
    if (includes('real') || includes('event')) return 'realtime';
    if (includes('daily') || includes('every day')) return 'daily';
    if (includes('weekly') || includes('every week')) return 'weekly';
    if (includes('monthly') || includes('every month')) return 'monthly';
  }
  if (id === 'documentation_readiness') {
    if (includes('clear') || includes('current')) return 'Clear and current';
    if (includes('partial')) return 'Partial documentation';
    if (includes('notes') || includes('examples')) return 'Notes or examples';
    if (includes('staff') || includes('knowledge')) return 'Mostly staff knowledge';
    if (includes('not sure') || includes('unknown')) return 'Not sure';
  }
  if (id === 'data_preparation_level') {
    if (includes('clean') && includes('complete') && includes('organized') && includes('current') && includes('consistent')) return 'clean';
    if (includes('existing') || includes('mostly ready') || includes('review') || includes('organizing')) return 'existing';
    if (includes('substantial') || includes('mostly staff') || includes('staff knowledge') || includes('limited')) return 'limited';
    if (includes('some') || includes('partial') || includes('gaps')) return 'partial';
    if (includes('not sure') || includes('unknown')) return 'unknown';
  }
  if (id === 'provider_replaced_portion' || id === 'software_replaced_portion') {
    if (includes('entire') || normalized === 'all') return 'all';
    if (includes('part')) return 'part';
    if (includes('nothing') || includes('none') || normalized === 'no') return 'none';
    if (includes('not sure') || includes('unknown')) return 'unknown';
  }
  if (id === 'response_need') {
    if (includes('urgent')) return 'urgent';
    if (includes('few') || includes('hours')) return 'hours';
    if (includes('next')) return 'next';
    if (includes('recommend')) return 'recommend';
  }

  return value;
}

function createLocalAnalysis(areaId, description) {
  const area = estimatorBank.areas.find((candidate) => candidate.id === areaId);
  const lower = description.toLowerCase();
  const systems = [];
  const evidence = [];
  const connectionAction = /\b(?:connect(?:ed|ing|ion)?|integrat(?:e|ed|ing|ion)|read(?:s|ing)?|write(?:s|ing)?|sync(?:s|ed|ing)?|send(?:s|ing)?|updat(?:e|ed|ing)|creat(?:e|ed|ing)|retriev(?:e|ed|ing)|submit(?:s|ted|ting)?|post(?:s|ed|ing)|import(?:s|ed|ing)?|export(?:s|ed|ing)?|access|query|fetch|push|pull|modify|delete|move|capture)\b/i;

  function findTerm(term) {
    const normalized = term.toLowerCase();
    let fromIndex = 0;
    while (fromIndex < lower.length) {
      const index = lower.indexOf(normalized, fromIndex);
      if (index < 0) return -1;
      const before = lower[index - 1] || '';
      const after = lower[index + normalized.length] || '';
      if (!/[a-z0-9]/.test(before) && !/[a-z0-9]/.test(after)) return index;
      fromIndex = index + normalized.length;
    }
    return -1;
  }

  function sentenceAt(index) {
    let start = index;
    let end = index;
    while (start > 0 && !/[.!?;\n]/.test(description[start - 1])) start -= 1;
    while (end < description.length && !/[.!?;\n]/.test(description[end])) end += 1;
    return { start, end, text: description.slice(start, end).trim() };
  }

  function addSystem(name, quoteRange) {
    if (systems.some((system) => system.toLowerCase() === name.toLowerCase())) return;
    systems.push(name);
    evidence.push(quoteRange);
  }

  const facts = [];
  const factIds = new Set();
  function addFact(id, value, quote) {
    if (value === null || value === undefined || value === '' || factIds.has(id)) return;
    facts.push({ id, value: String(value), quote });
    factIds.add(id);
  }
  function addMatchedFact(id, pattern, transform = (match) => match[1]) {
    const match = description.match(pattern);
    if (match) addFact(id, transform(match), match[0]);
  }

  for (const name of estimatorBank.appNames) {
    const index = findTerm(name);
    if (index >= 0) {
      const quote = sentenceAt(index);
      if (connectionAction.test(quote.text) && quote.text.toLowerCase().includes(name.toLowerCase())) addSystem(name, quote);
    }
  }
  for (const [phrase, name] of localAppAliases) {
    const index = findTerm(phrase);
    if (index >= 0) {
      const quote = sentenceAt(index);
      if (connectionAction.test(quote.text) && quote.text.toLowerCase().includes(name.toLowerCase())) addSystem(name, quote);
    }
  }
  if (systems.length) {
    const start = Math.min(...evidence.map(quote => quote.start));
    const end = Math.max(...evidence.map(quote => quote.end));
    addFact('systems', systems.join(', '), description.slice(start, end).trim());
  }

  addMatchedFact('rule_count', /\b(\d+)\s+(?:business\s+)?rules?\b/i);
  addMatchedFact('people_count', /\b(?:team of\s+)?(\d+)\s+(?:people|staff(?: members?)?|employees?|users?)\b/i);
  addMatchedFact('department_count', /\b(\d+)\s+(?:teams?|departments?)\b/i);
  addMatchedFact('team_time', /\b(\d+(?:\.\d+)?)\s+(?:team\s+)?hours?\s+(?:each|per|a)\s+month\b/i);
  addMatchedFact('blended_hourly_cost', /(?:hourly cost(?: of)?|costs?)\s*(?:is|of|about|approximately)?\s*\$?([\d.]+)\s*(?:\/|per )?hour/i);
  addMatchedFact('capability_count', /\b(\d+)\s+(?:connected\s+)?capabilit(?:y|ies)\b/i);
  addMatchedFact('channel_count', /\b(\d+)\s+(?:destination\s+)?channels?\b/i);
  addMatchedFact('format_count', /\b(\d+)\s+(?:output\s+)?formats?\b/i);
  addMatchedFact('brand_count', /\b(\d+)\s+(?:brands?|websites?|sites?)\b/i);
  addMatchedFact('language_count', /\b(\d+)\s+languages?\b/i);
  addMatchedFact('market_count', /\b(\d+)\s+(?:target\s+)?markets?\b/i);
  addMatchedFact('initial_pages', /\b(?:initial(?:ly)?|starting with)\s+(\d+)\s+pages?\b/i);
  addMatchedFact('keyword_count', /\b(\d+)\s+(?:topics?|keywords?)\b/i);

  if (areaId === 'area8') {
    addMatchedFact('monthly_pages', /\b(\d+)\s+pages?\s+(?:each|per|a)\s+month\b/i);
    addMatchedFact('monthly_articles', /\b(\d+)\s+articles?\s+(?:each|per|a)\s+month\b/i);
  } else {
    addMatchedFact('monthly_outputs', /\b(\d+)\s+(?:outputs?|deliverables?|posts?|articles?|campaigns?)\s+(?:each|per|a)\s+month\b/i);
  }

  const cadencePatterns = [
    ['realtime', /\b(?:real[- ]?time|as (?:events|orders|requests) happen)\b/i],
    ['daily', /\b(?:daily|every day)\b/i],
    ['weekly', /\b(?:weekly|every week)\b/i],
    ['monthly', /\b(?:monthly|every month)\b/i],
  ];
  for (const [value, pattern] of cadencePatterns) {
    const match = description.match(pattern);
    if (match) {
      addFact('cadence', value, match[0]);
      break;
    }
  }

  addMatchedFact('documentation_readiness', /\b(?:clear|current|up-to-date)\s+(?:documentation|instructions?|SOPs?)\b/i, () => 'Clear and current');
  addMatchedFact('documentation_readiness', /\bpartial(?:ly)?\s+(?:documented|documentation|instructions?)\b/i, () => 'Partial documentation');
  addMatchedFact('documentation_readiness', /\b(?:notes?|examples?)\b/i, () => 'Notes or examples');
  addMatchedFact('documentation_readiness', /\b(?:staff|team) knowledge\b/i, () => 'Mostly staff knowledge');
  addMatchedFact('data_preparation_level', /\b(?:all instructions and data are complete, organized, current, and consistent)\b/i, () => 'clean');
  addMatchedFact('data_preparation_level', /\b(?:mostly ready|existing material needs review|already organized)\b/i, () => 'existing');
  addMatchedFact('data_preparation_level', /\b(?:some (?:cleanup|preparation|organizing)|partly organized|gaps remain)\b/i, () => 'partial');
  addMatchedFact('data_preparation_level', /\b(?:substantial|major|extensive) (?:cleanup|preparation|organizing)\b/i, () => 'limited');

  addMatchedFact('action_mode', /\b(?:automatically|without (?:manual|human) approval)\b/i, () => 'automatic');
  addMatchedFact('action_mode', /\b(?:after approval|once approved|following approval)\b/i, () => 'approved');
  addMatchedFact('action_mode', /\b(?:prepares?|creates?|writes?) drafts? (?:for|before) (?:a person|staff|our team|human)?\s*(?:to )?approv/i, () => 'draft');
  addMatchedFact('consequential', /\b(?:affect|change|update) (?:money|payments?|stock|inventory|orders?|sensitive records?)\b/i, () => 'yes');

  const descriptionTokens = scopeTokens(description);
  const routeCandidates = [...new Set(area?.routes || [])];
  const routes = routeCandidates.map((route) => ({
    route,
    score: tokenOverlap(descriptionTokens, scopeTokens(route)),
  })).filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ route }) => route);

  const materialQuestion = /number|how many|volume|scope|which .*included|what should.*handle|what.*included|rule|approval|exception|restriction|access|review/i;
  const fieldScores = (area?.fields || []).filter((field) => field.id !== 'generic').map((field) => ({
    field,
    score: tokenOverlap(
      descriptionTokens,
      scopeTokens(`${field.question} ${field.options || ''} ${field.purpose || ''}`),
    ),
  })).filter(({ score }) => score > 0).sort((a, b) => b.score - a.score);
  const relevantFields = fieldScores.filter(({ score }) => score >= 2).slice(0, 6).map(({ field }) => field.id);
  for (const route of routes) {
    const routeFields = (area?.fields || []).filter((field) => field.route === route);
    const important = routeFields.find((field) => materialQuestion.test(field.question));
    if (important && !relevantFields.includes(important.id) && relevantFields.length < 8) {
      relevantFields.push(important.id);
    }
  }
  if (!relevantFields.length) {
    relevantFields.push(...fieldScores.slice(0, 3).map(({ field }) => field.id));
  }

  for (const match of description.matchAll(/\b(\d+(?:\.\d+)?)\s+([a-z][a-z-]*)\b/gi)) {
    const nounTokens = scopeTokens(match[2]);
    const candidate = fieldScores.find(({ field }) =>
      materialQuestion.test(field.question)
      && tokenOverlap(nounTokens, scopeTokens(`${field.question} ${field.purpose || ''}`)) > 0
      && !factIds.has(field.id));
    if (candidate) {
      addFact(candidate.field.id, match[1], match[0]);
      if (!relevantFields.includes(candidate.field.id)) relevantFields.unshift(candidate.field.id);
    }
  }
  const agentSignals = /\b(ai|agent|interpret|classif\w*|decid\w*|recommend\w*|prioriti[sz]\w*)\b/i;
  const solution = agentSignals.test(description) ? 'agent' : 'workflow';
  const allowedFieldIds = new Set(globalThis.AOCJourneyContract.fields(areaId).map((field) => field.id));
  return {
    title: `${area?.title || 'Business'} process`,
    summary: description.trim().replace(/\s+/g, ' ').slice(0, 320),
    solution,
    recommendationReason: solution === 'agent'
      ? 'Your wording suggests judgment or recommendations may be involved; confirm this classification.'
      : 'A workflow is the conservative starting point until the required complexity questions are reviewed.',
    classification: {
      steps: null,
      variations: null,
      decisions: null,
      reason: 'Local organization does not infer pricing-sensitive complexity.',
    },
    routes,
    facts: facts.filter((fact) => allowedFieldIds.has(fact.id)),
    relevantFields: [...new Set(relevantFields)].filter((id) => allowedFieldIds.has(id)).slice(0, 8),
    uncertainties: [
      'Basic local organization was used. Review every required field before calculating.',
    ],
    localFallback: true,
  };
}

async function readAnalysisResponse(response) {
  const body = await response.text();
  let data = null;
  let invalidJson = false;

  if (body.trim()) {
    try {
      data = JSON.parse(body);
    } catch {
      invalidJson = true;
    }
  }

  if (!response.ok || invalidJson || (!data?.analysis && !data?.localFallback)) {
    return { localFallback: true };
  }

  return data;
}

export function useEstimator() {
  const [state, setState] = useState(createInitialState);
  const requestRef = useRef(0);

  const selectedArea = useMemo(
    () => estimatorBank.areas.find((area) => area.id === state.area),
    [state.area],
  );

  const goTo = useCallback((step) => {
    setState((current) => {
      if (!Number.isInteger(step) || step < 1 || step > 8) return current;
      if (step > current.step) {
        const issue = firstStepIssue(current, step);
        if (issue) return {...current, step: issue.step, navigationIssue: {...issue}};
      }
      if (step === 8 && (!current.result || current.dirty || !current.result.auditPurchasable || !['server','example'].includes(current.calculationSource))) return {...current,step:7};
      return { ...current, step, navigationIssue: null };
    });
  }, []);

  const chooseArea = useCallback((area) => {
    setState((current) => {
      if (current.area === area) return current;
      requestRef.current += 1;
      return { ...createInitialState(requestRef.current), area };
    });
  }, []);

  const setDescription = useCallback((description) => {
    requestRef.current += 1;
    setState((current) => markDirty({
      ...current,
      description,
      request: requestRef.current,
      analysisError: '',
    }));
  }, []);

  const loadExample = useCallback(() => {
    const example = categoryExamples[state.area];
    if (!example) return;
    const request = ++requestRef.current;
    const analysis = createLocalAnalysis(state.area, example.description);
    const area = estimatorBank.areas.find(item => item.id === state.area);
    const visible = scopeQuestions(area).filter(field => Object.hasOwn(example.answers, field.id)).map(field => field.id);
    const facts = Object.fromEntries(Object.keys(example.answers).map(id => [id, 'Illustrative example input. Review and edit this value.']));
    setState({ ...createInitialState(request), area: state.area, step: 2, exampleId: state.area,
      description: example.description, answers: { ...example.answers }, facts, visible,
      analysis: { ...analysis, title: `${area.label} example`,
        summary: 'Illustrative sample process. Every prefilled answer can be edited.',
        solution: example.answers.solution,
        classification: { steps: example.answers.steps_band, variations: example.answers.variation_band,
          decisions: null, reason: 'Sample complexity assumptions, not an AI assessment of your business.' },
        facts: [], relevantFields: visible, uncertainties: ['Example inputs are illustrative. Start your own estimate for a business-specific assessment.'] },
      routes: analysis.routes,
    });
  }, [state.area]);

  const useExampleAsStartingPoint = useCallback(() => {
    requestRef.current += 1;
    setState(current => ({ ...markDirty(current), step: 2, exampleId: '', result: null,
      calculationSource: '', facts: {}, profileSources: {}, analysis: null,
      answers: Object.fromEntries(Object.entries(current.answers).map(([key,value]) => [key,
        typeof value === 'number' && !numericFields.has(key) ? String(value) : value])),
      request: requestRef.current, working: false, analysisError: '' }));
  }, []);

  const mark = useCallback((key, rawValue) => {
    let value = rawValue;
    if (numericFields.has(key)) {
      value = rawValue === '' || rawValue === null ? null : Number(rawValue);
      if (value !== null && (!Number.isFinite(value) || value < 0)) return false;
    } else {
      value = rawValue === '' ? null : rawValue;
    }

    requestRef.current += 1;
    setState((current) => {
      const expensePrefix = key === 'provider_savings_estimate' ? 'provider' : key === 'software_savings_estimate' ? 'software' : null;
      const answers = { ...current.answers };
      if (expensePrefix) {
        const totalKey = expensePrefix === 'provider' ? 'replacement_provider_cost' : 'software_replaced_cost';
        const amount = rawValue === '' || rawValue === null ? null : Number(rawValue);
        if (amount !== null && (!Number.isFinite(amount) || amount < 0)) return current;
        answers[totalKey] = amount;
        answers[`${expensePrefix}_replaced_portion`] = amount === null ? null : 'all';
        answers[`${expensePrefix}_removed_amount`] = null;
      } else answers[key] = value;
      if (key === 'rule_count_band') delete answers.rule_count;
      if (key === 'system_access_review' && value !== 'yes') { delete answers.system_review_name; delete answers.system_review_actions; }
      const facts = { ...current.facts };
      const profileSources = { ...current.profileSources };
      delete facts[key];
      if (key === 'rule_count_band') delete facts.rule_count;
      delete profileSources[key];
      if (expensePrefix) {
        for (const id of [expensePrefix === 'provider' ? 'replacement_provider_cost' : 'software_replaced_cost', `${expensePrefix}_replaced_portion`, `${expensePrefix}_removed_amount`]) {
          delete facts[id]; delete profileSources[id];
        }
      }
      if (key === 'rule_count_band') delete profileSources.rule_count;
      return markDirty({ ...current, answers, facts, profileSources, systemScreeningError: '', navigationIssue: null });
    });
    return true;
  }, []);

  const applyProfileFacts = useCallback((selected, revision, area) => {
    requestRef.current += 1;
    setState(current => {
      if (current.area !== area) return current;
      const merged = mergeCompanyFacts(current, selected, revision);
      return merged.count ? markDirty({ ...current, answers: merged.answers, profileSources: merged.profileSources, working: false }) : current;
    });
  }, []);

  const toggleRoute = useCallback((route) => {
    requestRef.current += 1;
    setState((current) => {
      const currentArea = estimatorBank.areas.find((area) => area.id === current.area);
      if (!currentArea) return current;
      const isSelected = current.routes.includes(route);
      if (isSelected) {
        const routeFieldIds = currentArea.fields
          .filter((field) => field.route === route)
          .map((field) => field.id);
        return markDirty({
          ...current,
          routes: current.routes.filter((item) => item !== route),
          routeOverrides: { ...current.routeOverrides, [route]: false },
          visible: current.visible.filter(
            (id) => !routeFieldIds.includes(id) || current.answers[id] || current.manualVisible.includes(id),
          ),
        });
      }

      const routeFields = currentArea.fields.filter((field) => field.route === route);
      const materialFields = routeFields.filter((field) =>
        /number|how many|volume|scope|which .*included|what should.*handle|what.*included|billing rule|amount.*work|different.*rule/i.test(
          field.question,
        ),
      );
      const suggestions = materialFields.length ? materialFields : routeFields.slice(0, 2);
      return markDirty({
        ...current,
        routes: [...current.routes, route],
        routeOverrides: { ...current.routeOverrides, [route]: true },
        visible: [...new Set([...current.visible, ...suggestions.map((field) => field.id)])]
          .filter((id) => !current.removedScopeFields.includes(id)),
      });
    });
  }, []);

  const addVisibleField = useCallback((fieldId) => {
    requestRef.current += 1;
    setState((current) => {
      const area = estimatorBank.areas.find((candidate) => candidate.id === current.area);
      if (!scopeQuestions(area).some((field) => field.id === fieldId)) return current;
      return markDirty({
        ...current,
        visible: [...new Set([...current.visible, fieldId])],
        manualVisible: [...new Set([...current.manualVisible, fieldId])],
        removedScopeFields: current.removedScopeFields.filter((id) => id !== fieldId),
        working: false,
      });
    });
  }, []);

  const removeVisibleField = useCallback((fieldId) => {
    requestRef.current += 1;
    setState((current) => {
      const area = estimatorBank.areas.find((candidate) => candidate.id === current.area);
      if (!current.visible.includes(fieldId) || !scopeQuestions(area).some((field) => field.id === fieldId)) return current;
      const answers = { ...current.answers };
      const facts = { ...current.facts };
      const profileSources = { ...current.profileSources };
      delete answers[fieldId];
      delete facts[fieldId];
      delete profileSources[fieldId];
      return markDirty({
        ...current,
        answers,
        facts,
        profileSources,
        visible: current.visible.filter((id) => id !== fieldId),
        manualVisible: current.manualVisible.filter((id) => id !== fieldId),
        removedScopeFields: [...new Set([...current.removedScopeFields, fieldId])],
        analysis: current.analysis ? {
          ...current.analysis,
          facts: current.analysis.facts.filter((fact) => fact.id !== fieldId),
          relevantFields: current.analysis.relevantFields.filter((id) => id !== fieldId),
        } : null,
        working: false,
      });
    });
  }, []);

  const setConfirmed = useCallback((confirmed) => {
    requestRef.current += 1;
    setState((current) => ({ ...current, confirmed, calculating: false }));
  }, []);

  const calculate = useCallback(async () => {
    const issue = firstStepIssue(state);
    if (issue) {
      setState(current => ({...current, step: issue.step, navigationIssue: {...issue}}));
      return {ok: false, message: issue.message};
    }

    if (state.exampleId) {
      // Sample calculations use the same pricing engine without saving fake customer estimates.
      const result = calculateEstimate({ ...normalizeAnswers(state.answers), area: state.area,
        process_confirmed: true, selected_task_count: Math.max(1, state.routes.length) });
      setState(current => ({ ...current, result, confirmed: true, dirty: false, calculating: false, calculationSource: 'example' }));
      return { ok: true, message: 'Example calculated using sample inputs. Nothing was saved or submitted.' };
    }
    const request = ++requestRef.current;
    const areaId = state.area;
    const answers = normalizeAnswers(state.answers);
    setState((current) => ({ ...current, confirmed: true, calculating: true }));
    let result;
    let source = 'server';
    let response;
    let record;
    try {
      response = await fetch('/api/journey/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ area: areaId, routes: state.routes, answers, confirmed: true }),
      });
    } catch {
      source = 'local-preview';
      result = calculateEstimate({ ...answers, area: areaId, process_confirmed: true,
        selected_task_count: Math.max(1, state.routes.length) });
    }

    if (response) {
      let payload = null;
      try {
        const text = await response.text();
        payload = text.trim() ? JSON.parse(text) : null;
      } catch {
        // An unreadable response means the calculation service is unavailable.
      }

      if (response.ok && payload?.result) {
        result = payload.result;
        record = payload.record;
      } else if (response.status >= 400 && response.status < 500) {
        if (request !== requestRef.current) return { ok: false, stale: true };
        setState((current) => ({ ...current, calculating: false }));
        return {
          ok: false,
          message: payload?.error || 'Please review the calculation details and try again.',
        };
      } else {
        source = 'local-preview';
        result = calculateEstimate({ ...answers, area: areaId, process_confirmed: true,
          selected_task_count: Math.max(1, state.routes.length) });
      }
    }
    if (request !== requestRef.current) return { ok: false, stale: true };
    setState((current) => ({
      ...current,
      result,
      confirmed: true,
      dirty: false,
      calculating: false,
      calculationSource: source,
    }));
    return {
      ok: true,
      message: source === 'server'
        ? record?.skipped ? 'Estimate calculated for this session. It was not saved.' : record?.saved === false ? record.error : record?.saved === true
          ? 'Estimate calculated and saved.' : 'Estimate calculated and verified by the server.'
        : 'Server calculation is unavailable; showing a local preview that requires server verification.',
    };
  }, [state.answers, state.area, state.confirmed, state.exampleId, state.routes]);

  const organize = useCallback(async () => {
    if (state.exampleId && state.description === categoryExamples[state.exampleId]?.description) {
      setState(current => ({ ...current, step: 3 }));
      return { ok: true, message: 'Example answers are ready. Review and edit the sample details.' };
    }
    if (state.description.trim().length < 30) {
      const message = 'Please describe your process in at least 30 characters before continuing.';
      setState(current => ({ ...current, analysisError: message }));
      requestAnimationFrame(() => document.getElementById('description')?.focus());
      return { ok: false, message };
    }

    const request = ++requestRef.current;
    const description = state.description;
    const areaId = state.area;
    setState((current) => ({ ...current, working: true, analysisError: '', request }));

    try {
      let data;
      try {
        const response = await fetch('/api/journey/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ area: areaId, text: description }),
        });
        data = await readAnalysisResponse(response);
      } catch {
        data = { localFallback: true };
      }
      if (request !== requestRef.current) return { ok: false, stale: true };

      const analysis = data.localFallback
        ? createLocalAnalysis(areaId, description)
        : globalThis.AOCJourneyContract.validate(data.analysis, description, areaId);
      setState((current) => {
        if (current.area !== areaId) return current;
        const answers = { ...current.answers };
        for (const key of Object.keys(current.facts)) delete answers[key];
        const facts = {};

        for (const fact of analysis.facts) {
          if (current.removedScopeFields.includes(fact.id)) continue;
          if (answers[fact.id] !== undefined && !current.facts[fact.id]) continue;
          let value = normalizePrefillValue(fact.id, fact.value);
          if (numericFields.has(fact.id)) {
            if (!/^\d+(\.\d+)?$/.test(String(value))) continue;
            value = Number(value);
          }
          if (fact.id === 'systems') {
            value = value.split(/[,;\n]+/).map((item) => item.trim()).filter(Boolean);
          }
          answers[fact.id] = value;
          facts[fact.id] = fact.quote;
        }

        for (const [key, value] of [
          ['steps_band', analysis.classification.steps],
          ['variation_band', analysis.classification.variations],
          ['decision_band', analysis.classification.decisions],
        ]) {
          if (value !== null && (answers[key] === undefined || current.facts[key])) {
            answers[key] = value;
            facts[key] = 'Proposed classification; review the explanation.';
          }
        }

        if (!answers.solution || current.facts.solution) {
          answers.solution = analysis.solution;
          facts.solution = 'Recommended from your description; editable.';
        }

        const routes = [
          ...analysis.routes.filter((route) => current.routeOverrides[route] !== false),
          ...Object.entries(current.routeOverrides)
            .filter(([, selected]) => selected)
            .map(([route]) => route),
        ];
        const currentArea = estimatorBank.areas.find((area) => area.id === current.area);
        const manualRouteFields = current.visible.filter((id) => {
          const field = currentArea?.fields.find((candidate) => candidate.id === id);
          return field && current.routeOverrides[field.route] === true;
        });

        return markDirty({
          ...current,
          step: 3,
          answers,
          facts,
          analysis: {
            ...analysis,
            facts: analysis.facts.filter((fact) => !current.removedScopeFields.includes(fact.id)),
            relevantFields: analysis.relevantFields.filter((id) => !current.removedScopeFields.includes(id)),
          },
          routes: [...new Set(routes)],
          visible: [...new Set([
            ...analysis.relevantFields,
            ...current.manualVisible,
            ...manualRouteFields,
          ])].filter((id) => !current.removedScopeFields.includes(id)),
          working: false,
          analysisError: '',
        });
      });
      return {
        ok: true,
        message: analysis.localFallback
          ? 'Description organized locally. Review the required details before calculating.'
          : 'Description organized. Review and complete the remaining details.',
      };
    } catch (error) {
      if (request === requestRef.current) {
        setState((current) => ({
          ...current,
          step: 3,
          working: false,
          analysisError: 'Your description is preserved. Automatic organization was unavailable; complete the editable answers below.',
        }));
        return { ok: true, message: 'Automatic organization was unavailable. Your description is preserved; complete the editable fields.' };
      }
      return { ok: false, stale: true };
    }
  }, [state.area, state.description, state.exampleId]);

  const restart = useCallback(() => {
    requestRef.current += 1;
    setState(createInitialState(requestRef.current));
  }, []);

  useEffect(() => {
    const bridge = {
      getState: () => structuredClone(state),
      calculate: calculateEstimate,
    };
    globalThis.AOCJourney = bridge;
    return () => { if (globalThis.AOCJourney === bridge) delete globalThis.AOCJourney; };
  }, [state]);

  const actions = useMemo(() => ({
    addVisibleField,
    calculate,
    chooseArea,
    goTo,
    loadExample,
    useExampleAsStartingPoint,
    mark,
    organize,
    applyProfileFacts,
    removeVisibleField,
    restart,
    setConfirmed,
    setDescription,
    toggleRoute,
  }), [addVisibleField, calculate, chooseArea, goTo, loadExample, useExampleAsStartingPoint, mark, organize, applyProfileFacts,
    removeVisibleField, restart, setConfirmed, setDescription, toggleRoute]);

  return { state, selectedArea, actions };
}
