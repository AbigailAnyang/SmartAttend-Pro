import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Play } from 'lucide-react';
import Header from '../../components/layout/Header';
import Card from '../../components/ui/Card';
import { Select } from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Alert from '../../components/ui/Alert';
import { PageLoader } from '../../components/ui/LoadingSpinner';
import { courseService } from '../../services/api/courses';
import { sessionService } from '../../services/api/sessions';
import { getCurrentPosition } from '../../context/AuthContext';

export default function StartSession() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState('');
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetchingLocation, setFetchingLocation] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    courseService
      .getAll()
      .then((res) => {
        const list = res.data.courses || [];
        setCourses(list);
        if (list.length) setCourseId(String(list[0].id));
      })
      .catch(() => setError('Failed to load courses'));
  }, []);

  const getLocation = async () => {
    setFetchingLocation(true);
    setError('');
    try {
      const pos = await getCurrentPosition();
      setLocation(pos);
    } catch {
      setError('Unable to get your location. Please enable GPS and try again.');
    } finally {
      setFetchingLocation(false);
    }
  };

  const handleStart = async () => {
    if (!courseId) {
      setError('Please select a course');
      return;
    }
    if (!location) {
      setError('Please capture your location first');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const { data } = await sessionService.start({
        course_id: Number(courseId),
        latitude: location.latitude,
        longitude: location.longitude,
      });
      navigate(`/lecturer/sessions/${data.session.id}/qr`);
    } catch (err) {
      const errors = err.response?.data?.errors;
      if (errors) {
        setError(Object.values(errors).flat()[0]);
      } else {
        setError(err.response?.data?.message || 'Failed to start session');
      }
    } finally {
      setLoading(false);
    }
  };

  if (!courses.length && !error) return <PageLoader />;

  return (
    <div>
      <Header
        title="Start Attendance Session"
        subtitle="Begin a new class session with geolocation verification"
      />

      <div className="mx-auto max-w-xl">
        <Card>
          {error && (
            <div className="mb-4">
              <Alert type="error" message={error} onClose={() => setError('')} />
            </div>
          )}

          <div className="space-y-5">
            <Select
              label="Select Course"
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
            >
              <option value="">Choose a course...</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.course_code} — {course.course_name}
                </option>
              ))}
            </Select>

            <div className="rounded-xl border border-slate-200 p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <MapPin size={20} />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-slate-900">Class Location</p>
                  <p className="text-xs text-slate-500">
                    Students must be within 50m to mark attendance
                  </p>
                </div>
              </div>

              {location ? (
                <div className="mt-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                  <p>Latitude: {location.latitude.toFixed(6)}</p>
                  <p>Longitude: {location.longitude.toFixed(6)}</p>
                </div>
              ) : (
                <p className="mt-3 text-sm text-slate-500">Location not captured yet</p>
              )}

              <Button
                variant="secondary"
                className="mt-4"
                onClick={getLocation}
                loading={fetchingLocation}
              >
                <MapPin size={16} />
                {location ? 'Refresh Location' : 'Capture Location'}
              </Button>
            </div>

            <Button
              className="w-full"
              size="lg"
              onClick={handleStart}
              loading={loading}
              disabled={!courseId || !location}
            >
              <Play size={18} />
              Start Session
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
