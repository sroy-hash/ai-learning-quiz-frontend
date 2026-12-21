import type { AppDataState } from '@/types';
import { SEED_ORGANISATIONS, SEED_USERS, SEED_INVITATIONS } from './users';
import { SEED_COURSES } from './courses';
import { SEED_MATERIALS, SEED_TOPICS } from './materials';
import { SEED_ATTEMPTS, SEED_QUIZZES } from './quizzes';
import { SEED_ASSIGNMENTS, SEED_SUBMISSIONS } from './assignments';
import {
  SEED_ACTIVITIES,
  SEED_EVALUATION_RUNS,
  SEED_NOTIFICATIONS,
  SEED_STRONG_TOPICS,
  SEED_TUTOR_CONVERSATIONS,
  SEED_WEAK_TOPICS,
} from './extras';

export { SEED_CITATIONS } from './extras';

export function createSeedAppData(): AppDataState {
  return {
    organisations: SEED_ORGANISATIONS,
    activeOrgId: 'nisum',
    members: SEED_USERS,
    courses: SEED_COURSES,
    topics: SEED_TOPICS,
    materials: SEED_MATERIALS,
    quizzes: SEED_QUIZZES,
    attempts: SEED_ATTEMPTS,
    assignments: SEED_ASSIGNMENTS,
    submissions: SEED_SUBMISSIONS,
    invitations: SEED_INVITATIONS,
    notifications: SEED_NOTIFICATIONS,
    activities: SEED_ACTIVITIES,
    tutorConversations: SEED_TUTOR_CONVERSATIONS,
    evaluationRuns: SEED_EVALUATION_RUNS,
    weakTopics: SEED_WEAK_TOPICS,
    strongTopics: SEED_STRONG_TOPICS,
    aiRequestsCount: 1240,
    aiInputTokens: 2840000,
    aiOutputTokens: 1120000,
  };
}
