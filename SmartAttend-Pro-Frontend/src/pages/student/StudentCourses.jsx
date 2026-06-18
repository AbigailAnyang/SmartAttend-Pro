import { useEffect, useState } from 'react';
import { BookOpen, Plus } from 'lucide-react';
import Header from '../../components/layout/Header';
import Card, { CardHeader } from '../../components/ui/Card';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Alert from '../../components/ui/Alert';
import { PageLoader } from '../../components/ui/LoadingSpinner';
import { courseService } from '../../services/api/courses';
import { enrollmentService } from '../../services/api/enrollments';
import { useAuth } from '../../context/AuthContext';

export default function StudentCourses() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [enrolling, setEnrolling] = useState(null);

  const fetchData = async () => {
    try {
      const [coursesRes, enrollRes] = await Promise.all([
        courseService.getAll(),
        enrollmentService.getAll(),
      ]);
      setCourses(coursesRes.data.courses || []);
      setEnrollments(enrollRes.data.enrollments || []);
    } catch {
      setError('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const enrolledCourseIds = enrollments
    .filter((e) => e.student_id === user.id)
    .map((e) => e.course_id);

  const handleEnroll = async (courseId) => {
    setEnrolling(courseId);
    setError('');
    setMessage('');
    try {
      await enrollmentService.enroll({
        student_id: user.id,
        course_id: courseId,
      });
      setMessage('Successfully enrolled in course!');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Enrollment failed');
    } finally {
      setEnrolling(null);
    }
  };

  const myCourses = courses.filter((c) => enrolledCourseIds.includes(c.id));
  const availableCourses = courses.filter((c) => !enrolledCourseIds.includes(c.id));

  const enrolledColumns = [
    {
      key: 'course_code',
      label: 'Code',
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-brand-600">
          {row.course_code}
        </span>
      ),
    },
    { key: 'course_name', label: 'Course Name' },
    {
      key: 'lecturer',
      label: 'Lecturer',
      render: (row) => row.lecturer?.name || '—',
    },
    {
      key: 'status',
      label: 'Status',
      render: () => <Badge variant="success">Enrolled</Badge>,
    },
  ];

  if (loading) return <PageLoader />;

  return (
    <div>
      <Header
        title="My Courses"
        subtitle="View enrolled courses and enroll in new ones"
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

      <Card className="mb-6">
        <CardHeader
          title="Enrolled Courses"
          subtitle={`${myCourses.length} course${myCourses.length !== 1 ? 's' : ''}`}
        />
        {myCourses.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center">
            <p className="text-sm text-slate-500">You haven&apos;t enrolled in any courses yet</p>
          </div>
        ) : (
          <Table columns={enrolledColumns} data={myCourses} />
        )}
      </Card>

      <Card>
        <CardHeader
          title="Available Courses"
          subtitle="Enroll in courses to attend sessions"
        />
        {availableCourses.length === 0 ? (
          <div className="flex flex-col items-center py-12">
            <BookOpen size={32} className="text-slate-300" />
            <p className="mt-3 text-sm text-slate-500">No more courses available</p>
          </div>
        ) : (
          <div className="space-y-3">
            {availableCourses.map((course) => (
              <div
                key={course.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3"
              >
                <div>
                  <p className="font-semibold text-slate-900">{course.course_name}</p>
                  <p className="text-xs text-slate-500">
                    {course.course_code} · {course.lecturer?.name}
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={() => handleEnroll(course.id)}
                  loading={enrolling === course.id}
                >
                  <Plus size={14} />
                  Enroll
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
