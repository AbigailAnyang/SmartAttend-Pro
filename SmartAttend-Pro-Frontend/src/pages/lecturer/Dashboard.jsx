import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Calendar,
  TrendingUp,
  Play,
  ArrowRight,
} from 'lucide-react';
import Header from '../../components/layout/Header';
import StatCard from '../../components/ui/StatCard';
import Card, { CardHeader } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { PageLoader } from '../../components/ui/LoadingSpinner';
import { dashboardService } from '../../services/api/dashboard';
import { sessionService } from '../../services/api/sessions';
import { useAuth } from '../../context/AuthContext';

export default function LecturerDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, sessionsRes] = await Promise.all([
          dashboardService.getStats(),
          sessionService.getActive(),
        ]);
        setStats(statsRes.data);
        setSessions(sessionsRes.data.sessions || []);
      } catch {
        setStats({
          total_sessions: 0,
          active_sessions: 0,
          total_students: 0,
          attendance_rate: 0,
        });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <PageLoader />;

  return (
    <div>
      <Header
        title={`Welcome back, ${user?.name?.split(' ')[0]}`}
        subtitle="Here's what's happening with your classes today"
      />

      <div className="mb-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Sessions"
          value={stats?.total_sessions}
          icon={Calendar}
          color="brand"
        />
        <StatCard
          title="Active Sessions"
          value={stats?.active_sessions}
          icon={Play}
          color="emerald"
          trend={stats?.active_sessions > 0 ? 'Live now' : undefined}
        />
        <StatCard
          title="Total Students"
          value={stats?.total_students}
          icon={Users}
          color="violet"
        />
        <StatCard
          title="Attendance Rate"
          value={`${stats?.attendance_rate || 0}%`}
          icon={TrendingUp}
          color="amber"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Active Sessions"
            subtitle="Sessions currently accepting attendance"
            action={
              <Link to="/lecturer/sessions/start">
                <Button size="sm">
                  <Play size={14} />
                  Start New
                </Button>
              </Link>
            }
          />
          {sessions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center">
              <p className="text-sm text-slate-500">No active sessions right now</p>
              <Link to="/lecturer/sessions/start" className="mt-2 inline-block text-sm font-semibold text-brand-600">
                Start a session →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {sessions.slice(0, 5).map((session) => (
                <div
                  key={session.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/50 px-4 py-3"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      {session.course?.course_name || 'Course'}
                    </p>
                    <p className="text-xs text-slate-500">{session.session_code}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="success">Active</Badge>
                    <Link to={`/lecturer/sessions/${session.id}/qr`}>
                      <Button variant="ghost" size="sm">
                        <ArrowRight size={16} />
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <CardHeader title="Quick Actions" subtitle="Common tasks at your fingertips" />
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { to: '/lecturer/courses/create', label: 'Create Course', desc: 'Add a new course' },
              { to: '/lecturer/sessions/start', label: 'Start Session', desc: 'Begin attendance' },
              { to: '/lecturer/analytics', label: 'View Analytics', desc: 'Session insights' },
              { to: '/lecturer/fraud', label: 'Fraud Logs', desc: 'Detect anomalies' },
            ].map((action) => (
              <Link
                key={action.to}
                to={action.to}
                className="group rounded-xl border border-slate-100 p-4 transition-all hover:border-brand-200 hover:bg-brand-50/50"
              >
                <p className="font-semibold text-slate-900 group-hover:text-brand-700">
                  {action.label}
                </p>
                <p className="text-xs text-slate-500">{action.desc}</p>
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
