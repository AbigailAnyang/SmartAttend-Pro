import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ScanLine, BookOpen, CheckCircle, Clock } from 'lucide-react';
import Header from '../../components/layout/Header';
import StatCard from '../../components/ui/StatCard';
import Card, { CardHeader } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { PageLoader } from '../../components/ui/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';
import { attendanceService } from '../../services/api/attendance';
import { enrollmentService } from '../../services/api/enrollments';
import { sessionService } from '../../services/api/sessions';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [attendance, setAttendance] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [activeSessions, setActiveSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [attRes, enrollRes, sessionsRes] = await Promise.all([
          attendanceService.getMyAttendance(),
          enrollmentService.getAll(),
          sessionService.getActive(),
        ]);
        setAttendance(attRes.data.attendance || []);
        const myEnrollments = (enrollRes.data.enrollments || []).filter(
          (e) => e.student_id === user.id
        );
        setEnrollments(myEnrollments);
        setActiveSessions(sessionsRes.data.sessions || []);
      } catch {
        // use empty defaults
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user.id]);

  if (loading) return <PageLoader />;

  const presentCount = attendance.filter((a) => a.status === 'present').length;

  return (
    <div>
      <Header
        title={`Hello, ${user?.name?.split(' ')[0]}`}
        subtitle="Track your attendance and scan QR codes for check-in"
      />

      <div className="mb-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Enrolled Courses"
          value={enrollments.length}
          icon={BookOpen}
          color="brand"
        />
        <StatCard
          title="Total Check-ins"
          value={attendance.length}
          icon={CheckCircle}
          color="emerald"
        />
        <StatCard
          title="Present"
          value={presentCount}
          icon={CheckCircle}
          color="violet"
        />
        <StatCard
          title="Active Sessions"
          value={activeSessions.length}
          icon={Clock}
          color="amber"
          trend={activeSessions.length > 0 ? 'Sessions live now' : undefined}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Quick Check-in"
            subtitle="Scan a QR code to mark your attendance"
            action={
              <Link to="/student/scan">
                <Button>
                  <ScanLine size={16} />
                  Scan QR
                </Button>
              </Link>
            }
          />
          {activeSessions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center">
              <p className="text-sm text-slate-500">No active sessions at the moment</p>
            </div>
          ) : (
            <div className="space-y-3">
              {activeSessions.map((session) => (
                <div
                  key={session.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/50 px-4 py-3"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      {session.course?.course_name}
                    </p>
                    <p className="text-xs text-slate-500">{session.session_code}</p>
                  </div>
                  <Badge variant="success">Live</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <CardHeader
            title="Recent Attendance"
            subtitle="Your latest check-ins"
            action={
              <Link to="/student/history">
                <Button variant="ghost" size="sm">
                  View all
                </Button>
              </Link>
            }
          />
          {attendance.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center">
              <p className="text-sm text-slate-500">No attendance records yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {attendance.slice(0, 5).map((record) => (
                <div
                  key={record.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      {record.session?.course?.course_name || 'Class'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {record.check_in_time
                        ? new Date(record.check_in_time).toLocaleString()
                        : '—'}
                    </p>
                  </div>
                  <Badge variant={record.status === 'present' ? 'success' : 'warning'}>
                    {record.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
