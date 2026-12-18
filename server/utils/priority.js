const { MARKS_WEIGHT, INCOME_WEIGHT, INCOME_CAP } = require('./config');

function priorityScore(user) {
  const cgpa = Number(user?.profile?.education?.cgpa ?? 0);
  const rawIncome = user?.profile?.family?.annualIncome;
  const income = rawIncome == null ? INCOME_CAP : Number(rawIncome);

  const marksComponent = MARKS_WEIGHT * ((Math.max(0, Math.min(cgpa, 10)) / 10) * 100);
  const clampedIncome = Math.max(0, Math.min(income, INCOME_CAP));
  const incomeComponent = INCOME_WEIGHT * (1 - clampedIncome / INCOME_CAP) * 100;

  return Math.round(marksComponent + incomeComponent);
}

function isExternallyCovered(user, scholarship) {
  const externals = user?.externalScholarships || [];
  const verifiedTotal = externals
    .filter((item) => item.verified)
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  return verifiedTotal >= Number(scholarship?.amount || 0);
}

module.exports = {
  priorityScore,
  isExternallyCovered,
};
