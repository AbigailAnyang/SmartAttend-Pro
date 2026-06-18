import { useEffect, useState } from 'react';
import { ShieldAlert, AlertTriangle } from 'lucide-react';
import Header from '../../components/layout/Header';
import Card, { CardHeader } from '../../components/ui/Card';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import { Select } from '../../components/ui/Input';
import Alert from '../../components/ui/Alert';
import { PageLoader } from '../../components/ui/LoadingSpinner';
import { sessionService } from '../../services/api/sessions';
import { analyticsService } from '../../services/api/analytics';

export default function FraudLogs() {
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState('');
  const [fraudCases, setFraudCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    sessionService
      .getActive()
      .then((res) => {
        const list = res.data.sessions || [];
        setSessions(list);
        if (list.length) setSelectedSession(String(list[0].id));
      })
      .catch(() => setError('Failed to load sessions'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedSession) return;
    analyticsService
      .getFraudCases(selectedSession)
      .then((res) => setFraudCases(res.data.fraud_cases || []))
      .catch(() => setError('Failed to load fraud detection data'));
  }, [selectedSession]);

  const columns = [
    {
      key: 'device',
      label: 'Device',
      render: (row) => (
        <span className="max-w-xs truncate text-xs font-mono text-slate-600">
          {row.device || 'Unknown'}
        </span>
      ),
    },
    {
      key: 'students',
      label: 'Students',
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          {(row.students || []).map((name, i) => (
            <Badge key={i} variant="warning">
              {name}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      key: 'count',
      label: 'Count',
      render: (row) => (
        <span className="font-bold text-red-600">{row.count}</span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge variant="danger">
          <AlertTriangle size={12} className="mr-1" />
          {row.status}
        </Badge>
      ),
    },
  ];

  if (loading) return <PageLoader />;

  return (
    <div>
      <Header
        title="Fraud Detection"
        subtitle="Identify suspicious attendance patterns by device fingerprinting"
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

      <Card>
        <CardHeader
          title="Suspicious Activity"
          subtitle={`${fraudCases.length} potential fraud case${fraudCases.length !== 1 ? 's' : ''} detected`}
        />

        {fraudCases.length === 0 ? (
          <div className="flex flex-col items-center py-16">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <ShieldAlert size={28} />
            </div>
            <p className="font-semibold text-slate-900">All clear!</p>
            <p className="mt-1 text-sm text-slate-500">
              No suspicious device sharing detected for this session
            </p>
          </div>
        ) : (
          <Table columns={columns} data={fraudCases} />
        )}
      </Card>

      <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
        <p className="text-sm font-semibold text-amber-800">How fraud detection works</p>
        <p className="mt-1 text-sm text-amber-700">
          The system flags cases where multiple students check in from the same device,
          which may indicate attendance proxy fraud.
        </p>
      </div>
    </div>
  );
}
