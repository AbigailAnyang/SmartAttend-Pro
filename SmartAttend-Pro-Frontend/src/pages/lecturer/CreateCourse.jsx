import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/layout/Header';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Alert from '../../components/ui/Alert';
import { courseService } from '../../services/api/courses';
import { useAuth } from '../../context/AuthContext';

export default function CreateCourse() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ course_name: '', course_code: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await courseService.create({
        ...form,
        lecturer_id: user.id,
      });
      setSuccess('Course created successfully!');
      setTimeout(() => navigate('/lecturer/courses'), 1500);
    } catch (err) {
      const errors = err.response?.data?.errors;
      if (errors) {
        setError(Object.values(errors).flat()[0]);
      } else {
        setError(err.response?.data?.message || 'Failed to create course');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Header
        title="Create Course"
        subtitle="Add a new course to your teaching portfolio"
      />

      <div className="mx-auto max-w-xl">
        <Card>
          {error && (
            <div className="mb-4">
              <Alert type="error" message={error} />
            </div>
          )}
          {success && (
            <div className="mb-4">
              <Alert type="success" message={success} />
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Course Name"
              placeholder="e.g. Software Engineering"
              value={form.course_name}
              onChange={(e) => setForm({ ...form, course_name: e.target.value })}
              required
            />
            <Input
              label="Course Code"
              placeholder="e.g. CSC301"
              value={form.course_code}
              onChange={(e) => setForm({ ...form, course_code: e.target.value.toUpperCase() })}
              required
            />

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Assigned Lecturer
              </p>
              <p className="mt-1 font-semibold text-slate-900">{user?.name}</p>
              <p className="text-sm text-slate-500">{user?.email}</p>
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="submit" loading={loading}>
                Create Course
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate('/lecturer/courses')}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
