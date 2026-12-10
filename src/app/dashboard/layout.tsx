import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import ClientDashboard from '@/components/client-dashboard';

const JWT_SECRET = process.env.JWT_SECRET || 'your-default-secret-key';
const secret = new TextEncoder().encode(JWT_SECRET);

async function getUserFromToken() {
  const cookieStore = await cookies();
  const cookie = cookieStore.get('auth-token');
  if (!cookie?.value) return null;

  try {
    const { payload } = await jwtVerify(cookie.value, secret);
    return {
      userId: String(payload.userId || payload.id || payload.username || 'user'),
      role: (payload.role as 'admin' | 'teacher' | 'student') || 'student',
      name: String(payload.name || payload.username || 'User'),
    };
  } catch {
    return null;
  }
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getUserFromToken();
  const defaultUser = user || { userId: 'demo', role: 'admin', name: 'Demo User' };

  return <ClientDashboard user={defaultUser} />;
}
