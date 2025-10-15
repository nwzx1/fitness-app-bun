import { db } from './db/client';
import { users, daily_answers } from './db/schema';
import { generateAdaptiveQuestions } from './ai/questionEngine';
import { calculateHealthScore } from './lib/healthScore';
import prompts from 'prompts';
import { eq, desc } from 'drizzle-orm';

async function main() {
  console.log('\n🤖 Welcome to your Daily Fitness Assistant!\n');

  // --- User Setup ---
  const { name } = await prompts({ 
    type: 'text', 
    name: 'name', 
    message: 'What is your name?' 
  });

  let user = await db.query.users.findFirst({ where: eq(users.name, name) });
  if (!user) {
    const result = await db.insert(users).values({ name }).returning();
    user = result[0];
    console.log(`Welcome, ${name}! Let's get started.`);
  }

  // --- Fetch Previous Data ---
  const latestAnswer = await db.query.daily_answers.findFirst({
    where: eq(daily_answers.userId, user.id),
    orderBy: [desc(daily_answers.date)],
  });

  // --- Generate Questions ---
  console.log('\n📝 Generating your daily questions...');
  const questions = await generateAdaptiveQuestions(latestAnswer ? [latestAnswer] : [], { name: user.name });

  // --- Ask Questions ---
  const answers: any = {};
  for (const q of questions) {
    const response = await prompts({
      type: q.type === 'yes_no' ? 'confirm' : q.type === 'number' || q.type === 'rating' ? 'number' : 'text',
      name: 'value',
      message: q.question,
      initial: q.type === 'yes_no' ? true : undefined
    });
    answers[q.id] = response.value;
  }

  // --- Save Answers ---
  const today = new Date().toISOString().split('T')[0];
  await db.insert(daily_answers).values({
    userId: user.id,
    date: today,
    questions: questions,
    answers: answers,
  });

  // --- Calculate and Display Summary ---
  const { score, summary } = calculateHealthScore(questions, answers);
  console.log('\n✅ Data saved for today!');
  console.log(`📊 Your health score today is: ${score}/100`);
  console.log(`📝 Summary: ${summary}\n`);
}

main().catch(console.error);