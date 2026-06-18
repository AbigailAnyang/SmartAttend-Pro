import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { QrCode, Square, BarChart3 } from 'lucide-react';
import Header from '../../components/layout/Header';
import Card, { CardHeader } from '../../components/ui/Card';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Alert from '../../components/ui/Alert';
import { PageLoader } from '../../components/ui/LoadingSpinner';
import { sessionService } from '../../services/api/sessions';
import { courseService } from '../../services/api/courses';

export default function Sessions() {
  const [sessions, setSessions] = useState([]);
  const [allSessions, setAllSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const fetchSessions = async () => {
    try {
      const [activeRes, coursesRes] = await Promise.all([
        sessionService.getActive(),
        courseService.getAll(),
      ]);
      setSessions(activeRes.data.sessions || []);
      setAllSessions(activeRes.data.sessions || []);
    } catch {
      setError('Failed to load sessions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  const handleEndSession = async (id) => {
    try {
      await sessionService.end(id);
      setMessage('Session ended successfully');
      fetchSessions();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to end session');
    }
  };

  const columns = [
    {
      key: 'session_code',
      label: 'Session Code',
      render: (row) => (
        <span className="font-mono text-xs font-bold text-brand-600">
          {row.session_code}
        </span>
      ),
    },
    {
      key: 'course',
      label: 'Course',
      render: (row) => row.course?.course_name || '—',
    },
    {
      key: 'start_time',
      label: 'Started',
      render: (row) =>
        row.start_time
          ? new Date(row.start_time).toLocaleString()
          : '—',
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.is_active ? 'success' : 'default'}>
          {row.is_active ? 'Active' : 'Ended'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          {row.is_active && (
            <>
              <Link to={`/lecturer/sessions/${row.id}/qr`}>
                <Button variant="ghost" size="sm">
                  <QrCode size={16} />
                </Button>
              </Link>
              <Link to={`/lecturer/analytics?session=${row.id}`}>
                <Button variant="ghost" size="sm">
                  <BarChart3 size={16} />
                </Button>
              </Link>
              <Button
                variant="danger"
                size="sm"
                onClick={() => handleEndSession(row.id)}
              >
                <Square size={14} />
                End
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  if (loading) return <PageLoader />;

  return (
    <div>
      <Header
        title="Class Sessions"
        subtitle="View and manage all class attendance sessions"
      />

      {error && (
        <div className="mb-4">
          <Alert type="error" message={error} onClose={() => setError('')} />
        </div>
      )}
      {message && (
        <div className="mb-4">
          <Alert type="success" message={message} onClose={() => setMessage('')} />
        </div>
      )}

      <Card>
        <CardHeader
          title="Active Sessions"
          subtitle={`${sessions.length} session${sessions.length !== 1 ? 's' : ''} currently live`}
          action={
            <Link to="/lecturer/sessions/start">
              <Button>Start Session</Button>
            </Link>
          }
        />
        <Table
          columns={columns}
          data={allSessions}
          emptyMessage="No active sessions. Start one to begin taking attendance."
        />
      </Card>
    </div>
  );
}
