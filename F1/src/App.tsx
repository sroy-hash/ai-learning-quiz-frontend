/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppProvider, useApp } from './context/AppContext';
import { LandingScreen } from './screens/LandingScreen';
import { SignUpScreen } from './screens/SignUpScreen';
import { LogInScreen } from './screens/LogInScreen';
import { AcceptInvitationScreen } from './screens/AcceptInvitationScreen';
import { DashboardScreen } from './screens/DashboardScreen';
import { CourseListScreen } from './screens/CourseListScreen';
import { CourseDetailScreen } from './screens/CourseDetailScreen';
import {
  AnalyticsScreen,
  AssignmentsScreen,
  InvitationsScreen,
  QuizzesHubScreen,
  SettingsScreen,
  TeamMembersScreen,
  UsageCostScreen,
} from './screens/SecondaryScreens';

function AppRouter() {
  const { screen, currentUser } = useApp();

  if (screen === 'landing') return <LandingScreen />;
  if (screen === 'signup') return <SignUpScreen />;
  if (screen === 'login') return <LogInScreen />;
  if (screen === 'accept-invite') return <AcceptInvitationScreen />;

  if (!currentUser) {
    return <LogInScreen />;
  }

  switch (screen) {
    case 'dashboard':
      return <DashboardScreen />;
    case 'courses':
      return <CourseListScreen />;
    case 'course-detail':
      return <CourseDetailScreen />;
    case 'team':
      return <TeamMembersScreen />;
    case 'quizzes':
      return <QuizzesHubScreen />;
    case 'assignments':
      return <AssignmentsScreen />;
    case 'analytics':
      return <AnalyticsScreen />;
    case 'invitations':
      return <InvitationsScreen />;
    case 'usage':
      return <UsageCostScreen />;
    case 'settings':
      return <SettingsScreen />;
    default:
      return <DashboardScreen />;
  }
}

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
