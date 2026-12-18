function formatINR(amount) {
  return `₹${Math.round(Number(amount)).toLocaleString('en-IN')}`;
}

function checkArrayCriterion(criterion, value, allowedList, label, reasons) {
  if (!Array.isArray(allowedList) || allowedList.length === 0) {
    return;
  }

  if (!value) {
    reasons.push({
      criterion,
      passed: false,
      message: `${label} not provided; eligible: ${allowedList.join(', ')}`,
    });
    return;
  }

  const normalized = String(value).trim().toLowerCase();
  const matched = allowedList.some((item) => String(item).trim().toLowerCase() === normalized);

  reasons.push({
    criterion,
    passed: matched,
    message: matched
      ? `${label} ${value} meets the requirement (${allowedList.join(', ')})`
      : `${label} ${value} is not in eligible ${label.toLowerCase()} list (${allowedList.join(', ')})`,
  });
}

function checkEligibility(user, scholarship) {
  const criteria = scholarship?.criteria || {};
  const profile = user?.profile || {};
  const personal = profile.personal || {};
  const education = profile.education || {};
  const family = profile.family || {};
  const reasons = [];

  if (criteria.minCgpa != null && criteria.minCgpa > 0) {
    const cgpa = education.cgpa;
    if (cgpa == null) {
      reasons.push({
        criterion: 'minCgpa',
        passed: false,
        message: `CGPA not provided; minimum required is ${criteria.minCgpa}`,
      });
    } else {
      const passed = cgpa >= criteria.minCgpa;
      reasons.push({
        criterion: 'minCgpa',
        passed,
        message: passed
          ? `CGPA ${cgpa} meets the minimum of ${criteria.minCgpa}`
          : `CGPA ${cgpa} is below the minimum of ${criteria.minCgpa}`,
      });
    }
  }

  if (criteria.maxIncome != null && criteria.maxIncome > 0) {
    const income = family.annualIncome;
    if (income == null) {
      reasons.push({
        criterion: 'maxIncome',
        passed: false,
        message: `Family income not provided; limit is ${formatINR(criteria.maxIncome)}`,
      });
    } else {
      const passed = income <= criteria.maxIncome;
      reasons.push({
        criterion: 'maxIncome',
        passed,
        message: passed
          ? `Family income ${formatINR(income)} is within the limit of ${formatINR(criteria.maxIncome)}`
          : `Family income ${formatINR(income)} is above the limit of ${formatINR(criteria.maxIncome)}`,
      });
    }
  }

  checkArrayCriterion('categories', personal.category, criteria.categories, 'Category', reasons);
  checkArrayCriterion('genders', personal.gender, criteria.genders, 'Gender', reasons);
  checkArrayCriterion('states', personal.state, criteria.states, 'State', reasons);
  checkArrayCriterion('courses', education.course, criteria.courses, 'Course', reasons);

  return {
    eligible: reasons.every((reason) => reason.passed),
    reasons,
  };
}

module.exports = {
  checkEligibility,
  formatINR,
};
