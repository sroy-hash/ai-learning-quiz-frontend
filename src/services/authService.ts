export interface DemoAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'trainer' | 'learner';
  label: string;
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: 'u-admin',
    name: 'Sana Tiwari',
    email: 'sana@meridian.io',
    password: 'password123',
    role: 'admin',
    label: 'Admin',
  },
  {
    id: 'u-trainer',
    name: 'Rohan Mehta',
    email: 'rohan@nisum.com',
    password: 'password123',
    role: 'trainer',
    label: 'Trainer',
  },
  {
    id: 'u-learner',
    name: 'Asha Kulkarni',
    email: 'asha@nisum.com',
    password: 'password123',
    role: 'learner',
    label: 'Learner',
  },
];

export function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ML';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}
