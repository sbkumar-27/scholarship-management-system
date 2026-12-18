function calculateChance(userScore, applicantScores, slots) {
  const higherCount = applicantScores.filter((score) => score > userScore).length;
  const estimatedRank = 1 + higherCount;

  let chance = 'Low';
  if (estimatedRank <= slots) {
    chance = 'High';
  } else if (estimatedRank <= 2 * slots) {
    chance = 'Medium';
  }

  return { estimatedRank, chance };
}

module.exports = {
  calculateChance,
};
