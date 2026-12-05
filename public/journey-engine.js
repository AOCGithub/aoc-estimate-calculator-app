(function(root) {
  const Bank = typeof module === 'object' ? require('./approved-bank.js') : root.AOCBank;
  const Price = typeof module === 'object' ? require('./approved-pricing.js') : root.AOCPricing;
  const Rules = Price.simplified;

  const number = value => {
    if (value === null || value === undefined || value === '') return null;
    if (typeof value === 'string' && !value.trim()) return null;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  };
  const roundMoney = value => Math.round((value + Number.EPSILON) * 100) / 100;
  const normalized = value => String(value ?? '').trim().toLowerCase();

  function getConnections(value) {
    if (Array.isArray(value)) {
      const apps = value.map(app => String(app).trim()).filter(Boolean);
      return [...new Map(apps.map(app => [normalized(app), app])).values()];
    }
    if (typeof value !== 'string' || !value.trim()) return null;
    if (/^(none|no apps?|no connections?|not applicable)$/i.test(value.trim())) return [];
    if (/^(not sure|unknown)$/i.test(value.trim())) return null;
    const apps = value.split(/[,;\n]+/).map(app => app.trim()).filter(Boolean);
    return [...new Map(apps.map(app => [normalized(app), app])).values()];
  }

  function complexityBand(input, assumptions) {
    const values = [number(input.steps_band)];
    if (input.solution === 'agent') values.push(number(input.decision_band));
    const present = values.filter(value => value !== null);
    if (present.some(value => !Number.isInteger(value) || value < 1 || value > 4)) return null;
    if (present.length !== values.length) {
      assumptions.push('Missing complexity answers were treated as Moderate; higher known answers were retained.');
      return Math.max(Rules.unknownPolicy.coreBand, ...present);
    }
    return Math.max(...present);
  }

  function preparationLevel(input, warnings, assumptions) {
    const level = input.data_preparation_level;
    if (level === 'clean' && input.documentation_readiness === 'Clear and current') return 'clean';
    if (level === 'clean') {
      warnings.push('The readiness answers do not both confirm complete, current, usable instructions and data; an allowance for preparation was included.');
      return 'existing';
    }
    if (['existing', 'partial', 'limited'].includes(level)) return level;
    if (input.documentation_readiness === 'Mostly staff knowledge') {
      assumptions.push('Preparation was unknown, but mostly staff-held knowledge requires the higher limited-source allowance.');
      return 'limited';
    }
    assumptions.push(`Preparation readiness was unknown; the $${Rules.prep[Rules.unknownPolicy.preparationLevel].toLocaleString('en-US')} middle-tier preparation allowance was used.`);
    return Rules.unknownPolicy.preparationLevel;
  }

  function monthlyWorkload(input, complexity, connectionCount, assumptions) {
    const area = Bank.areas.find(candidate => candidate.id === input.area);
    const candidates = (area?.fields || [])
      .filter(field => /month|monthly/i.test(field.question))
      .map(field => number(input[field.id]))
      .filter(value => value !== null);
    const explicitVolume = candidates.length > 0;
    const monthlyItems = explicitVolume
      ? Math.max(...candidates)
      : Rules.usage.defaultMonthlyItems;
    const scheduledChecks = Rules.usage.scheduledChecks[input.cadence] ?? Rules.usage.defaultMonthlyChecks;
    if (!explicitVolume) assumptions.push(`Monthly workload was unknown; ${Rules.usage.defaultMonthlyItems} items were assumed.`);
    assumptions.push(input.cadence === 'realtime' ? 'The Make budget assumes event-triggered runs without scheduled polling; actual usage depends on the design.' : `${scheduledChecks} scheduled checks per month were assumed for the Make budget.`);

    const usageLevel = complexity === 1 ? 'simple' : complexity === 2 ? 'moderate' : 'complex';
    const usage = Rules.usage[usageLevel];
    const selectedTaskCount = number(input.selected_task_count);
    const extraTasks = Math.max(0, (selectedTaskCount === null ? 1 : selectedTaskCount) - 1);
    const taskFactor = 1 + Rules.usage.extraTaskFactor * extraTasks;
    const informationText = Object.entries(input)
      .filter(([key]) => key.startsWith('data_material_'))
      .map(([, value]) => String(value ?? ''))
      .join(' ');
    const documentHeavy = /\b(pdf|scans?|handwriting|attachments?|extraction)\b/i.test(informationText)
      || /\b(some|substantial)\b/i.test(String(input.data_material_format || ''));
    const informationFactor = documentHeavy ? Rules.usage.documentHeavyFactor : 1;
    const credits = (base, perConnection) => Math.ceil(
      Math.max(Rules.usage.minimumCredits, (monthlyItems * (base + perConnection * connectionCount)
        * taskFactor * informationFactor + scheduledChecks) * Rules.usage.buffer) / Rules.usage.rounding,
    ) * Rules.usage.rounding;
    const lowCredits = credits(usage.low, Rules.usage.connectionLow);
    const highCredits = credits(usage.high, Rules.usage.connectionHigh);
    const budgetRounding = Rules.makeBudget.rounding;
    const lowBudget = Math.max(
      Rules.makeBudget.minimumLow,
      Math.ceil((lowCredits * Rules.makeBudget.per1000CreditsLow / 1000)
        / budgetRounding) * budgetRounding,
    );
    const highBudget = Math.max(
      Rules.makeBudget.minimumHigh,
      Math.ceil((highCredits * Rules.makeBudget.per1000CreditsHigh / 1000)
        / budgetRounding) * budgetRounding,
      lowBudget,
    );
    return {
      complexity: usageLevel,
      monthlyItems,
      scheduledChecks,
      selectedTaskCount: extraTasks + 1,
      lowCredits,
      highCredits,
      lowBudget,
      highBudget,
      documentHeavy,
      explicitVolume,
    };
  }

  function savings(input, prefix, errors) {
    const amountKey = prefix === 'provider'
      ? 'replacement_provider_cost' : 'software_replaced_cost';
    const portionKey = prefix === 'provider'
      ? 'provider_replaced_portion' : 'software_replaced_portion';
    const removedKey = prefix === 'provider'
      ? 'provider_removed_amount' : 'software_removed_amount';
    const amount = number(input[amountKey]);
    const portion = input[portionKey];
    const removedAmount = number(input[removedKey]);
    if (amount !== null && amount < 0) errors.push(`${prefix} cost cannot be negative.`);
    if (removedAmount !== null && removedAmount < 0) errors.push(`${prefix} savings cannot be negative.`);
    if (amount === null || portion === 'none') return { amount: 0, counted: false };
    if (portion === 'all') return { amount, counted: amount > 0 };
    if (portion === 'part' && removedAmount !== null) {
      if (removedAmount > amount) errors.push(`${prefix} savings cannot exceed current cost.`);
      return { amount: Math.min(amount, removedAmount), counted: removedAmount > 0 };
    }
    return { amount: 0, counted: false };
  }

  function calculate(input, pricing = Price) {
    const rules = pricing.simplified || Rules;
    const errors = [];
    const pending = [];
    const warnings = [];
    const assumptions = [];
    const lines = [];
    const add = (label, amount, status) => {
      if (amount > 0) lines.push({ label, amount, ...(status ? { status } : {}) });
    };

    if (!rules.activeAreaIds.includes(input.area)) {
      errors.push('Choose one of the currently available business areas.');
    }
    for (const [key, value] of Object.entries(input)) {
      if (typeof value === 'number' && (!Number.isFinite(value) || value < 0)) {
        errors.push(`Use a nonnegative finite value for ${key}.`);
      }
    }
    if (!input.process_confirmed) pending.push('Review and confirm the process scope.');

    const band = complexityBand(input, assumptions);
    if (band === null) errors.push('Complexity answers must be whole numbers from 1 to 4.');
    const level = band === null ? 'moderate' : band === 1 ? 'simple' : band === 2 ? 'moderate' : 'complex';
    const connections = getConnections(input.systems);
    if (connections === null) pending.push('List the apps involved to complete the estimate. Enter None only if no apps are needed; unknown apps need review.');
    const connectionCount = connections?.length ?? 0;

    const people = number(input.people_count);
    const departments = number(input.department_count);
    if (people === null || people < 1 || !Number.isInteger(people)) {
      pending.push('Enter a positive whole number of people in scope.');
    }
    if (departments === null || departments < 1 || !Number.isInteger(departments)) {
      pending.push('Enter a positive whole number of departments in scope.');
    }

    for (const [key, label] of [
      ['workspace_context', 'Choose the business workspace context or Not sure.'],
      ['ai_account_context', 'Choose the AI account context or Not sure.'],
      ['documentation_readiness', 'Confirm what instructions or examples are available.'],
      ['data_information_location', 'Confirm where the process information is located or choose Not sure.'],
      ['data_preparation_level', 'Confirm the preparation/readiness level or choose Not sure.'],
      ['data_preparation_owner', 'Choose who will prepare missing information, or select Help us decide.'],
    ]) {
      if (!input[key]) pending.push(label);
    }

    if (!['yes','no','unknown'].includes(input.system_access_review)) {
      pending.push('Answer the system access question in Apps and software.');
    }
    if (input.system_access_review === 'yes') {
      if (!String(input.system_review_name || '').trim()) pending.push('Name the system that needs checking in Apps and software.');
      if (!String(input.system_review_actions || '').trim()) pending.push('Describe the actions needed in that system in Apps and software.');
    }
    // A flagged system is advisory, not a pricing surcharge or a paid-check gate.
    const technicalReview = input.system_access_review === 'yes' ? {
      system: String(input.system_review_name || '').trim(),
      actions: String(input.system_review_actions || '').trim(),
      fee: rules.technicalReviewFee,
      status: 'Verification recommended',
    } : null;

    const prep = preparationLevel(input, warnings, assumptions);
    const prepCost = rules.prep[prep];
    const componentsComplete = band !== null && connections !== null
      && people !== null && people >= 1 && Number.isInteger(people)
      && departments !== null && departments >= 1 && Number.isInteger(departments);
    let pricingFactors = null;
    if (componentsComplete) {
      const effort = rules.effort;
      const appLevel = input.app_work_level;
      if (appLevel && appLevel !== 'unknown' && !Object.hasOwn(effort.appWork, appLevel)) errors.push('Choose a valid app-work scope.');
      const effectiveAppLevel = connections.length === 0 ? 'basic'
        : Object.hasOwn(effort.appWork, appLevel) ? appLevel : rules.unknownPolicy.appWorkLevel;
      if (connections.length && (!appLevel || appLevel === 'unknown')) assumptions.push(`App-specific work was not confirmed; a $${effort.appWork[rules.unknownPolicy.appWorkLevel].toLocaleString('en-US')} middle-tier app-work allowance was used, independent of app count.`);
      const ruleCount = number(input.rule_count);
      if (input.rule_count != null && input.rule_count !== '' && (ruleCount === null || !Number.isSafeInteger(ruleCount) || ruleCount < 0)) errors.push('Business-rule count must be a nonnegative safe whole number.');
      const variation = number(input.variation_band);
      if (variation !== null && (!Number.isInteger(variation) || variation < 1 || variation > 4)) errors.push('Rule variation must be a whole number from 1 to 4.');
      const countBand = input.rule_count_band;
      if (countBand && countBand !== 'unknown' && !Object.hasOwn(effort.ruleBands, countBand)) errors.push('Choose a valid business-rule range.');
      const unknownCount = countBand === 'unknown' || (!countBand && ruleCount === null);
      const countAllowance = countBand ? (effort.ruleBands[countBand] ?? rules.unknownPolicy.ruleWork)
        : ruleCount === null ? rules.unknownPolicy.ruleWork
          : effort.ruleThresholds.find(item => item.max === null || ruleCount <= item.max).amount;
      if (unknownCount) assumptions.push('Business-rule count was not confirmed; the $1,500 middle-tier rule-work allowance was used, or a higher known rule-variation allowance.');
      const variationAllowance = effort.ruleVariation[variation] ?? effort.ruleVariation[rules.unknownPolicy.ruleVariationBand];
      if (variation === null) assumptions.push('Rule variation was unknown; the $1,500 middle-tier rule-variation allowance was assumed.');
      const ruleAllowance = Math.max(countAllowance, variationAllowance);
      const approval = input.approval_depth;
      if (approval && approval !== 'unknown' && !Object.hasOwn(effort.extraApprovals, approval)) errors.push('Choose a valid approval approach.');
      const approvalAllowance = effort.extraApprovals[approval] ?? effort.extraApprovals[rules.unknownPolicy.approvalDepth];
      if (!approval || approval === 'unknown') assumptions.push(`Approval paths were not confirmed; a $${approvalAllowance.toLocaleString('en-US')} additional-review allowance was used.`);
      const controlAllowance = input.consequential === 'yes' ? effort.sensitiveControls
        : input.consequential === 'no' ? 0 : rules.unknownPolicy.safeguards;
      if (!['yes','no'].includes(input.consequential)) assumptions.push(`Business impact was not confirmed; a $${controlAllowance.toLocaleString('en-US')} safeguards/testing allowance was used.`);
      const rollout = people <= 4 ? 0 : people <= 15 ? effort.rolloutMedium : effort.rolloutLarge;
      pricingFactors = {
        foundation: rules.initialFoundationFee, core: rules.core[level], appWork: effort.appWork[effectiveAppLevel],
        ruleWork: ruleAllowance, preparation: prepCost, safeguards: controlAllowance,
        additionalApprovals: approvalAllowance, rollout,
        extraTeamHandoffs: Math.max(0, departments - 1) * effort.extraDepartment,
        appWorkLevel: effectiveAppLevel, statedRuleCount: ruleCount, ruleCountBand: countBand || null,
      };
      // Preserve the existing workflow-development anchors. The first-project
      // foundation is added exactly once; discovery stays a separate service.
      const allocation = rules.baseAllocation;
      add('Initial Setup & Automation Foundation', pricingFactors.foundation);
      add('Core Process Build', pricingFactors.core * allocation.core);
      add('Additional Implementation Complexity', pricingFactors.core * allocation.complexity + pricingFactors.appWork + pricingFactors.ruleWork);
      add('Documents & Data Preparation', pricingFactors.core * allocation.preparation + pricingFactors.preparation);
      add('Approvals, Testing & Team Handover', pricingFactors.core * allocation.handover + controlAllowance + approvalAllowance + rollout + pricingFactors.extraTeamHandoffs);
    }

    if (input.data_material_conflict
      && !/^(no known conflict|no conflict|none|not sure|unknown)$/i.test(String(input.data_material_conflict).trim())) {
      pending.push('AOC must review the known information conflict before confirming feasibility.');
    }
    if (input.data_material_restriction
      && !/^(available|not sure|unknown)$/i.test(String(input.data_material_restriction).trim())) {
      pending.push('AOC must review the information restriction before confirming feasibility.');
    }

    const hoursValue = number(input.team_time);
    const rate = number(input.blended_hourly_cost);
    if (hoursValue !== null && hoursValue <= 0) errors.push('Monthly team hours must be greater than zero.');
    if (rate !== null && rate <= 0) errors.push('Average internal hourly cost must be greater than zero.');

    const freed = rules.roi.mode !== 'discovery-only' && hoursValue !== null && hoursValue > 0 ? hoursValue * rules.freedFraction : null;
    const retained = rules.roi.mode !== 'discovery-only' && hoursValue !== null && hoursValue > 0 ? hoursValue * rules.retainedFraction : null;
    const capacity = freed !== null && rate !== null && rate > 0 ? roundMoney(freed * rate) : null;
    const provider = savings(input, 'provider', errors);
    const software = savings(input, 'software', errors);
    const confirmedCash = roundMoney(provider.amount + software.amount);
    const cash = provider.counted || software.counted ? confirmedCash : null;
    const baselineMonthlyBenefit = capacity === null ? null : roundMoney(capacity + confirmedCash);
    const providerNotCounted = !provider.counted;
    const softwareNotCounted = !software.counted;

    const subtotal = lines.reduce((total, line) => total + line.amount, 0);
    const build = componentsComplete && !errors.some(error => /people in scope|departments in scope|Complexity answers/.test(error))
      ? roundMoney(subtotal) : null;
    const low = build; // Compatibility alias; current estimates expose one price.
    const high = build;
    const audit = build === null ? null : roundMoney(build * rules.auditFraction);
    // Discovery is purchased separately. The five implementation items include
    // the foundation exactly once. An eligible credit reduces the later balance.
    const ids = ['foundation', 'core', 'complexity', 'preparation', 'handover'];
    let allocated = 0;
    lines.forEach((line, index) => {
      line.id = ids[index];
      line.amount = index === lines.length - 1 ? roundMoney(build - allocated) : roundMoney(line.amount);
      allocated = roundMoney(allocated + line.amount);
    });
    const workload = band === null ? null : monthlyWorkload(input, band, connectionCount, assumptions);
    const roiReady = freed !== null && capacity !== null;
    const buildBlockers = pending.some(item =>
      /apps involved|people in scope|departments in scope|information conflict|information restriction|confirm the process scope/i.test(item),
    );
    const pendingUnique = [...new Set(pending)];
    const eligible = build !== null && !errors.length && !buildBlockers
      && pendingUnique.length === 0;
    const creditReason = `The ${rules.paidServiceName} fee may be credited once toward an accepted fixed-price implementation when eligible. AOC confirms eligibility and timing.`;

    return {
      version: rules.version,
      technicalReview,
      pricingModel: "five-group-effort-v4-foundation-separate-discovery",
      estimateDisplay: "single-price",
      roiStatus: rules.roi.mode === "discovery-only" ? "To be assessed during discovery" : "Illustrative",
      pricingFactors,
      discoveryIncluded: false,
      discoverySeparate: true,
      combinedBeforeCredit: build === null ? null : roundMoney(build + audit),
      eligibleCombinedTotal: build,
      remainingBuild: build === null ? null : roundMoney(build - audit),
      lines,
      known: roundMoney(subtotal),
      build,
      provisionalBuild: build,
      buildQuoted: false,
      low,
      high,
      audit,
      auditRate: rules.auditFraction,
      auditPurchasable: eligible,
      paidServiceName: rules.paidServiceName,
      freeServiceName: rules.freeServiceName,
      credit: { status: 'conditional', amount: null, potentialAmount: audit, reason: creditReason },
      level,
      pending: pendingUnique,
      errors: [...new Set(errors)],
      warnings: [...new Set(warnings)],
      assumptions: [...new Set(assumptions)],
      monthly: 0,
      monthlyParts: [],
      freed: freed === null ? null : roundMoney(freed),
      retained: retained === null ? null : roundMoney(retained),
      capacity,
      provider: provider.amount,
      software: software.amount,
      providerSavingsNotCounted: providerNotCounted,
      softwareSavingsNotCounted: softwareNotCounted,
      cash,
      gross: baselineMonthlyBenefit,
      baselineMonthlyBenefit,
      recurring: null,
      net: baselineMonthlyBenefit,
      payback: build !== null && baselineMonthlyBenefit > 0 ? build / baselineMonthlyBenefit : null,
      yearInvestment: build,
      yearGross: baselineMonthlyBenefit === null ? null : roundMoney(12 * baselineMonthlyBenefit),
      yearNet: build !== null && baselineMonthlyBenefit !== null
        ? roundMoney(12 * baselineMonthlyBenefit - build) : null,
      yearRoi: build > 0 && baselineMonthlyBenefit !== null
        ? roundMoney(((12 * baselineMonthlyBenefit - build) / build) * 100) : null,
      vendor: null,
      usage: workload,
      makeBudget: workload ? { low: workload.lowBudget, high: workload.highBudget } : null,
      launchSupport: null,
      commercialReady: eligible && pendingUnique.length === 0,
      commercialNotice: rules.notices.estimate,
      feasibility: pendingUnique.some(item => /information conflict|information restriction/i.test(item))
        ? 'Potential blocker'
        : pendingUnique.some(item => /apps involved/i.test(item))
          ? 'Needs app-work review' : 'Needs verification',
    };
  }

  const api = { calculate };
  if (typeof module === 'object') module.exports = api;
  else root.AOCJourneyEngine = api;
})(globalThis);
