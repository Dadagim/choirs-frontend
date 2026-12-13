import {useEffect, useRef, useState} from 'react';
import {BrowserQRCodeReader} from '@zxing/browser';
import {api} from '../api.js';

function getTokenFromQr(value) {
    const trimmed = value.trim();
    const directToken = trimmed.match(/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i);
    if (directToken) return directToken[0];

    try {
        const url = new URL(trimmed, window.location.origin);
        return url.pathname.match(/\/attendance\/scan\/([\da-f-]{36})\/?$/i)?.[1] || null;
    } catch {
        return null;
    }
}

function AttendanceQrScannerPage() {
    const videoRef = useRef(null);
    const controlsRef = useRef(null);
    const processingRef = useRef(false);
    const [scanning, setScanning] = useState(false);
    const [error, setError] = useState('');
    const [result, setResult] = useState(null);
    const [manualCode, setManualCode] = useState('');

    useEffect(() => () => controlsRef.current?.stop(), []);

    const stopScanning = () => {
        controlsRef.current?.stop();
        controlsRef.current = null;
        setScanning(false);
    };

    const checkIn = async (value) => {
        if (processingRef.current) return;
        const token = getTokenFromQr(value);
        if (!token) {
            stopScanning();
            setError('That QR code is not an attendance code for this choir app.');
            return;
        }

        processingRef.current = true;
        stopScanning();
        setError('');
        setResult(null);
        try {
            const response = await api.post(`api/attendance-session/${token}/check-in/`);
            setResult(response.data);
        } catch (requestError) {
            setError(requestError.response?.data?.detail || requestError.message ||
                'Unable to record attendance.');
        } finally {
            processingRef.current = false;
        }
    };

    const startScanning = async () => {
        setError('');
        setResult(null);
        try {
            const reader = new BrowserQRCodeReader();
            controlsRef.current = await reader.decodeFromVideoDevice(
                undefined,
                videoRef.current,
                (decoded) => {
                    if (decoded) checkIn(decoded.getText());
                },
            );
            setScanning(true);
        } catch (cameraError) {
            setError(cameraError.message || 'Unable to start the camera. Allow camera access and try again.');
            setScanning(false);
        }
    };

    return (
        <main className="mx-auto my-8 w-full max-w-2xl px-4">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
                <h1 className="text-2xl font-bold text-slate-900">Scan attendance QR code</h1>
                <p className="mb-6 mt-2 text-slate-600">
                    Keep this page open, allow camera access, and point your camera at the attendance QR code.
                </p>

                {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-red-700" role="alert">{error}</p>}
                {result && (
                    <div className="mb-4 rounded-xl bg-green-50 p-4 text-green-900" role="status">
                        <h2 className="font-semibold">Attendance recorded</h2>
                        <p className="mt-1">{result.status} · {result.reason} · {result.date}</p>
                    </div>
                )}

                <video ref={videoRef} className="aspect-video w-full rounded-xl bg-slate-950"
                       muted playsInline aria-label="Camera view for scanning attendance QR codes"/>
                <div className="mt-4 flex flex-wrap gap-3">
                    {scanning ? (
                        <button className="btn-primary px-5 py-3" type="button" onClick={stopScanning}>
                            Stop camera
                        </button>
                    ) : (
                        <button className="btn-primary px-5 py-3" type="button" onClick={startScanning}>
                            Start camera scanner
                        </button>
                    )}
                </div>

                <form className="mt-6 border-t border-slate-200 pt-5" onSubmit={(event) => {
                    event.preventDefault();
                    checkIn(manualCode);
                }}>
                    <label className="grid gap-2 text-sm font-medium text-slate-700">
                        Or paste the attendance QR link or code
                        <input className="w-full rounded-xl border border-slate-300 px-3 py-2"
                               value={manualCode} onChange={(event) => setManualCode(event.target.value)}
                               autoComplete="off"/>
                    </label>
                    <button className="mt-3 rounded-xl border border-slate-300 px-4 py-2 font-medium"
                            type="submit">Check in with code</button>
                </form>
            </section>
        </main>
    );
}

export default AttendanceQrScannerPage;
