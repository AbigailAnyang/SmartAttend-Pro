import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { QrCode, RefreshCw, Users, Square } from 'lucide-react';
import Header from '../../components/layout/Header';
import Card, { CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Alert from '../../components/ui/Alert';
import Table from '../../components/ui/Table';
import { PageLoader } from '../../components/ui/LoadingSpinner';
import { sessionService } from '../../services/api/sessions';
import { attendanceService } from '../../services/api/attendance';

export default function QrAttendance() {
  const { id } = useParams();
  const [qrData, setQrData] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const fetchData = async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    try {
      const [qrRes, attRes] = await Promise.all([
        sessionService.getQr(id),
        attendanceService.getBySession(id),
      ]);
      setQrData(qrRes.data);
      setAttendance(attRes.data.attendance || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load QR code');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(() => fetchData(), 10000);
    return () => clearInterval(interval);
  }, [id]);

  const handleEndSession = async () => {
    try {
      await sessionService.end(id);
      setMessage('Session ended');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to end session');
    }
  };

  const columns = [
    {
      key: 'student',
      label: 'Student',
      render: (row) => row.student?.name || '—',
    },
    {
      key: 'matric',
      label: 'Matric No.',
      render: (row) => row.student?.matric_number || '—',
    },
    {
      key: 'check_in_time',
      label: 'Check-in Time',
      render: (row) =>
        row.check_in_time
          ? new Date(row.check_in_time).toLocaleTimeString()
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
        title="QR Attendance"
        subtitle="Display this QR code for students to scan"
      />

      {error && (
        <div className="mb-4">
          <Alert type="error" message={error} />
        </div>
      )}
      {message && (
        <div className="mb-4">
          <Alert type="success" message={message} />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Session QR Code"
            subtitle={qrData?.session_code}
            action={
              <Button variant="ghost" size="sm" onClick={() => fetchData(true)} loading={refreshing}>
                <RefreshCw size={16} />
              </Button>
            }
          />

          {qrData?.qr_code ? (
            <div className="flex flex-col items-center">
              <div className="rounded-2xl border-4 border-brand-100 bg-white p-4 shadow-lg">
                <img
                  src={`data:image/png;base64,${qrData.qr_code}`}
                  alt="Attendance QR Code"
                  className="h-64 w-64"
                />
              </div>
              <p className="mt-4 font-mono text-lg font-bold text-brand-600">
                {qrData.session_code}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Students scan this code to mark attendance
              </p>
              <div className="mt-6 flex gap-3">
                <Link to={`/lecturer/analytics?session=${id}`}>
                  <Button variant="secondary">
                    <Users size={16} />
                    View Analytics
                  </Button>
                </Link>
                <Button variant="danger" onClick={handleEndSession}>
                  <Square size={16} />
                  End Session
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center py-12">
              <QrCode size={48} className="text-slate-300" />
              <p className="mt-4 text-sm text-slate-500">QR code unavailable</p>
            </div>
          )}
        </Card>

        <Card>
          <CardHeader
            title="Live Attendance"
            subtitle={`${attendance.length} student${attendance.length !== 1 ? 's' : ''} checked in`}
          />
          <Table
            columns={columns}
            data={attendance}
            emptyMessage="Waiting for students to check in..."
          />
        </Card>
      </div>
    </div>
  );
}
