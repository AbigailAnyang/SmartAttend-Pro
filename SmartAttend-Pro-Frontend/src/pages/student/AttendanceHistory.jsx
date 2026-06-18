import { useEffect, useState } from 'react';
import { History } from 'lucide-react';
import Header from '../../components/layout/Header';
import Card, { CardHeader } from '../../components/ui/Card';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import Alert from '../../components/ui/Alert';
import { PageLoader } from '../../components/ui/LoadingSpinner';
import { attendanceService } from '../../services/api/attendance';

export default function AttendanceHistory() {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    attendanceService
      .getMyAttendance()
      .then((res) => setAttendance(res.data.attendance || []))
      .catch(() => setError('Failed to load attendance history'))
      .finally(() => setLoading(false));
  }, []);

  const columns = [
    {
      key: 'course',
      label: 'Course',
      render: (row) => row.session?.course?.course_name || '—',
    },
    {
      key: 'session',
      label: 'Session Code',
      render: (row) => (
        <span className="font-mono text-xs text-brand-600">
          {row.session?.session_code || '—'}
        </span>
      ),
    },
    {
      key: 'check_in_time',
      label: 'Check-in Time',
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

  const presentCount = attendance.filter((a) => a.status === 'present').length;
  const rate = attendance.length
    ? Math.round((presentCount / attendance.length) * 100)
    : 0;

  return (
    <div>
      <Header
        title="Attendance History"
        subtitle="View all your past attendance records"
      />

      {error && (
        <div className="mb-6">
          <Alert type="error" message={error} />
        </div>
      )}

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-center">
          <p className="text-2xl font-bold text-slate-900">{attendance.length}</p>
          <p className="text-xs text-slate-500">Total Records</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-center">
          <p className="text-2xl font-bold text-emerald-600">{presentCount}</p>
          <p className="text-xs text-slate-500">Present</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-center">
          <p className="text-2xl font-bold text-brand-600">{rate}%</p>
          <p className="text-xs text-slate-500">Attendance Rate</p>
        </div>
      </div>

      <Card>
        <CardHeader
          title="All Records"
          subtitle={`${attendance.length} attendance record${attendance.length !== 1 ? 's' : ''}`}
        />

        {attendance.length === 0 ? (
          <div className="flex flex-col items-center py-16">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <History size={28} />
            </div>
            <p className="font-semibold text-slate-900">No records yet</p>
            <p className="mt-1 text-sm text-slate-500">
              Scan a QR code during class to mark your attendance
            </p>
          </div>
        ) : (
          <Table columns={columns} data={attendance} />
        )}
      </Card>
    </div>
  );
}
