import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Users, UserCheck, UserX, TrendingUp } from 'lucide-react';
import Header from '../../components/layout/Header';
import Card, { CardHeader } from '../../components/ui/Card';
import StatCard from '../../components/ui/StatCard';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import { Select } from '../../components/ui/Input';
import Alert from '../../components/ui/Alert';
import { PageLoader } from '../../components/ui/LoadingSpinner';
import { sessionService } from '../../services/api/sessions';
import { analyticsService } from '../../services/api/analytics';

export default function Analytics() {
  const [searchParams] = useSearchParams();
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(searchParams.get('session') || '');
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    sessionService
      .getActive()
      .then((res) => {
        const list = res.data.sessions || [];
        setSessions(list);
        if (!selectedSession && list.length) {
          setSelectedSession(String(list[0].id));
        }
      })
      .catch(() => setError('Failed to load sessions'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedSession) return;
    setError('');
    analyticsService
      .getSessionAnalytics(selectedSession)
      .then((res) => setAnalytics(res.data))
      .catch(() => setError('Failed to load analytics for this session'));
  }, [selectedSession]);

  const columns = [
    { key: 'name', label: 'Student' },
    { key: 'matric_number', label: 'Matric No.' },
    { key: 'email', label: 'Email' },
    {
      key: 'check_in_time',
      label: 'Check-in',
      render: (row) =>
        row.check_in_time
          ? new Date(row.check_in_time).toLocaleString()
          : '—',
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'present' ? 'success' : 'warning'}>
          {row.status}
        </Badge>
      ),
    },
  ];

  if (loading) return <PageLoader />;

  return (
    <div>
      <Header
        title="Attendance Analytics"
        subtitle="Detailed insights for each class session"
      />

      <div className="mb-6 max-w-md">
        <Select
          label="Select Session"
          value={selectedSession}
          onChange={(e) => setSelectedSession(e.target.value)}
        >
          <option value="">Choose a session...</option>
          {sessions.map((s) => (
            <option key={s.id} value={s.id}>
              {s.session_code} — {s.course?.course_name}
            </option>
          ))}
        </Select>
      </div>

      {error && (
        <div className="mb-6">
          <Alert type="error" message={error} />
        </div>
      )}

      {analytics && (
        <>
          <div className="mb-2">
            <h3 className="text-lg font-bold text-slate-900">
              {analytics.course || analytics.session_code}
            </h3>
            <p className="text-sm text-slate-500">Session: {analytics.session_code}</p>
          </div>

          <div className="mb-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Students"
              value={analytics.total_students}
              icon={Users}
              color="brand"
            />
            <StatCard
              title="Present"
              value={analytics.present}
              icon={UserCheck}
              color="emerald"
            />
            <StatCard
              title="Absent"
              value={analytics.absent}
              icon={UserX}
              color="amber"
            />
            <StatCard
              title="Attendance Rate"
              value={`${analytics.attendance_rate}%`}
              icon={TrendingUp}
              color="violet"
            />
          </div>

          <Card>
            <CardHeader
              title="Attendees"
              subtitle={`${analytics.attendees?.length || 0} students marked present`}
            />
            <Table
              columns={columns}
              data={analytics.attendees || []}
              emptyMessage="No attendance records for this session"
            />
          </Card>

          <div className="mt-6">
            <div className="h-4 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full gradient-brand transition-all duration-500"
                style={{ width: `${analytics.attendance_rate}%` }}
              />
            </div>
            <p className="mt-2 text-center text-sm text-slate-500">
              {analytics.attendance_rate}% attendance rate
            </p>
          </div>
        </>
      )}
    </div>
  );
}
