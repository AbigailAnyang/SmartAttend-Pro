import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { ScanLine, MapPin, CheckCircle } from 'lucide-react';
import Header from '../../components/layout/Header';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Alert from '../../components/ui/Alert';
import Badge from '../../components/ui/Badge';
import { attendanceService } from '../../services/api/attendance';
import { getCurrentPosition } from '../../context/AuthContext';

export default function ScanAttendance() {
  const scannerRef = useRef(null);
  const html5QrRef = useRef(null);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [manualSessionId, setManualSessionId] = useState('');

  const stopScanner = async () => {
    if (html5QrRef.current) {
      try {
        await html5QrRef.current.stop();
        html5QrRef.current.clear();
      } catch {
        // ignore
      }
      html5QrRef.current = null;
    }
    setScanning(false);
  };

  const markAttendance = async (sessionId) => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const position = await getCurrentPosition();
      const { data } = await attendanceService.mark({
        session_id: Number(sessionId),
        latitude: position.latitude,
        longitude: position.longitude,
      });
      setSuccess(data.message || 'Attendance marked successfully!');
      if (data.distance_from_class) {
        setSuccess(`${data.message} (${data.distance_from_class})`);
      }
      await stopScanner();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          'Failed to mark attendance'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleScanSuccess = async (decodedText) => {
    try {
      const parsed = JSON.parse(decodedText);
      if (parsed.session_id) {
        setResult(parsed);
        await stopScanner();
        await markAttendance(parsed.session_id);
      }
    } catch {
      if (/^\d+$/.test(decodedText)) {
        setResult({ session_id: decodedText });
        await stopScanner();
        await markAttendance(decodedText);
      } else {
        setError('Invalid QR code format');
      }
    }
  };

  const startScanner = async () => {
    setError('');
    setSuccess('');
    setResult(null);

    try {
      const scanner = new Html5Qrcode('qr-reader');
      html5QrRef.current = scanner;
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        handleScanSuccess,
        () => {}
      );
      setScanning(true);
    } catch {
      setError('Camera access denied or unavailable. Use manual entry below.');
    }
  };

  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, []);

  const handleManualSubmit = () => {
    if (manualSessionId) {
      markAttendance(manualSessionId);
    }
  };

  return (
    <div>
      <Header
        title="Scan QR Code"
        subtitle="Point your camera at the lecturer's QR code to check in"
      />

      <div className="mx-auto max-w-lg space-y-6">
        {error && <Alert type="error" message={error} onClose={() => setError('')} />}
        {success && <Alert type="success" message={success} />}

        <Card>
          <div className="text-center">
            {!scanning && !success && (
              <div className="mb-6 flex flex-col items-center">
                <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl gradient-brand text-white shadow-lg">
                  <ScanLine size={36} />
                </div>
                <p className="text-sm text-slate-500">
                  Make sure you are within 50 meters of the classroom
                </p>
              </div>
            )}

            <div
              id="qr-reader"
              className={`overflow-hidden rounded-xl ${scanning ? 'block' : 'hidden'}`}
            />

            {!scanning && !success && (
              <Button size="lg" onClick={startScanner} className="w-full">
                <ScanLine size={18} />
                Start Camera Scanner
              </Button>
            )}

            {scanning && (
              <Button
                variant="secondary"
                className="mt-4 w-full"
                onClick={stopScanner}
              >
                Stop Scanner
              </Button>
            )}

            {loading && (
              <p className="mt-4 text-sm font-medium text-brand-600">
                Verifying location and marking attendance...
              </p>
            )}

            {result && success && (
              <div className="mt-4 flex items-center justify-center gap-2 text-emerald-600">
                <CheckCircle size={20} />
                <span className="font-semibold">Check-in complete!</span>
              </div>
            )}
          </div>
        </Card>

        <Card>
          <h3 className="mb-4 font-semibold text-slate-900">Manual Entry</h3>
          <p className="mb-4 text-sm text-slate-500">
            If the camera doesn&apos;t work, enter the session ID manually
          </p>
          <div className="flex gap-3">
            <input
              type="number"
              placeholder="Session ID"
              value={manualSessionId}
              onChange={(e) => setManualSessionId(e.target.value)}
              className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
            <Button onClick={handleManualSubmit} loading={loading}>
              Submit
            </Button>
          </div>
        </Card>

        <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
          <MapPin size={18} className="mt-0.5 shrink-0 text-blue-600" />
          <div>
            <p className="text-sm font-semibold text-blue-800">Location required</p>
            <p className="text-sm text-blue-700">
              Your GPS location is verified against the lecturer&apos;s classroom coordinates.
              You must be within 50 meters to successfully check in.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
