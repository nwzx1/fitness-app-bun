export function calculateHealthScore(questions: any[], answers: any): { score: number; summary: string } {
  let score = 0;
  let maxScore = 0;

  for (const q of questions) {
    const answer = answers[q.id];
    if (!answer) continue;

    if (q.question.toLowerCase().includes('sleep')) {
      maxScore += 25;
      const sleepHours = Number(answer);
      if (sleepHours >= 7 && sleepHours <= 9) score += 25;
      else if (sleepHours >= 6) score += 15;
    } else if (q.question.toLowerCase().includes('energy')) {
      maxScore += 25;
      const energyLevel = Number(answer);
      if (energyLevel >= 4) score += 25;
      else if (energyLevel === 3) score += 15;
    } else if (q.question.toLowerCase().includes('exercise')) {
      maxScore += 25;
      if (answer === true) score += 25;
    } else if (q.question.toLowerCase().includes('water')) {
      maxScore += 25;
      const waterGlasses = Number(answer);
      if (waterGlasses >= 8) score += 25;
      else if (waterGlasses >= 6) score += 15;
    }
  }

  const finalScore = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
  let summary = '';

  if (finalScore >= 80) {
    summary = 'Excellent work! You had a very healthy day.';
  } else if (finalScore >= 60) {
    summary = 'Good job! You made some healthy choices today.';
  } else {
    summary = 'A good start. Let\'s aim for a few more healthy habits tomorrow.';
  }

  return { score: finalScore, summary };
}