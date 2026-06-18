import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, BookOpen } from 'lucide-react';
import Header from '../../components/layout/Header';
import Card, { CardHeader } from '../../components/ui/Card';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { PageLoader } from '../../components/ui/LoadingSpinner';
import Alert from '../../components/ui/Alert';
import { courseService } from '../../services/api/courses';

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    courseService
      .getAll()
      .then((res) => setCourses(res.data.courses || []))
      .catch(() => setError('Failed to load courses'))
      .finally(() => setLoading(false));
  }, []);

  const columns = [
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
      key: 'created_at',
      label: 'Created',
      render: (row) =>
        row.created_at
          ? new Date(row.created_at).toLocaleDateString()
          : '—',
    },
    {
      key: 'status',
      label: 'Status',
      render: () => <Badge variant="success">Active</Badge>,
    },
  ];

  if (loading) return <PageLoader />;

  return (
    <div>
      <Header
        title="Courses"
        subtitle="Manage all courses in the system"
      />

      {error && (
        <div className="mb-6">
          <Alert type="error" message={error} />
        </div>
      )}

      <Card>
        <CardHeader
          title="All Courses"
          subtitle={`${courses.length} course${courses.length !== 1 ? 's' : ''} registered`}
          action={
            <Link to="/lecturer/courses/create">
              <Button>
                <Plus size={16} />
                New Course
              </Button>
            </Link>
          }
        />

        {courses.length === 0 ? (
          <div className="flex flex-col items-center py-16">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
              <BookOpen size={28} />
            </div>
            <p className="font-semibold text-slate-900">No courses yet</p>
            <p className="mt-1 text-sm text-slate-500">Create your first course to get started</p>
            <Link to="/lecturer/courses/create" className="mt-4">
              <Button>Create Course</Button>
            </Link>
          </div>
        ) : (
          <Table columns={columns} data={courses} />
        )}
      </Card>
    </div>
  );
}
