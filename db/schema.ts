import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
  id: integer('id').primaryKey(),
  name: text('name').notNull(),
});

export const daily_answers = sqliteTable('daily_answers', {
  id: integer('id').primaryKey(),
  userId: integer('userId').notNull().references(() => users.id),
  date: text('date').notNull(),
  questions: text('questions', { mode: 'json' }).notNull(),
  answers: text('answers', { mode: 'json' }).notNull(),
});
