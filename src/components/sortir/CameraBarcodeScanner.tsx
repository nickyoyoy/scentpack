import React, { useEffect, useId, useRef, useState } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { Camera, Flashlight, X, AlertCircle } from 'lucide-react';

export interface CameraBarcodeScannerProps {
  mejaLabel: string;
  onDetected: (code: string) => void;
  onClose: () => void;
}

function playBeep() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 1200;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.08);
    setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 150);
  } catch {
    // ignore audio restrictions
  }
}

export const CameraBarcodeScanner: React.FC<CameraBarcodeScannerProps> = ({
  mejaLabel,
  onDetected,
  onClose,
}) => {
  const regionId = useId().replace(/:/g, '_');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [starting, setStarting] = useState(true);
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);

  const onDetectedRef = useRef(onDetected);
  onDetectedRef.current = onDetected;

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const lastScanRef = useRef<{ code: string; at: number }>({ code: '', at: 0 });

  useEffect(() => {
    let active = true;
    let scanner: Html5Qrcode | null = null;

    try {
      scanner = new Html5Qrcode(regionId, {
        formatsToSupport: [
          Html5QrcodeSupportedFormats.CODE_128,
          Html5QrcodeSupportedFormats.CODE_39,
          Html5QrcodeSupportedFormats.CODE_93,
          Html5QrcodeSupportedFormats.CODABAR,
          Html5QrcodeSupportedFormats.EAN_13,
          Html5QrcodeSupportedFormats.EAN_8,
          Html5QrcodeSupportedFormats.UPC_A,
          Html5QrcodeSupportedFormats.ITF,
          Html5QrcodeSupportedFormats.QR_CODE,
        ],
        experimentalFeatures: {
          useBarCodeDetectorIfSupported: true,
        },
        verbose: false,
      });
      scannerRef.current = scanner;
    } catch (err) {
      setStarting(false);
      setErrorMsg(
        `Gagal inisialisasi kamera: ${err instanceof Error ? err.message : String(err)}`,
      );
      return;
    }

    scanner
      .start(
        { facingMode: 'environment' },
        {
          fps: 12,
          qrbox: (viewW: number, viewH: number) => ({
            width: Math.min(340, Math.max(180, Math.floor(viewW * 0.85))),
            height: Math.min(130, Math.max(70, Math.floor(viewH * 0.45))),
          }),
          aspectRatio: 1.5,
        },
        (decodedText) => {
          const clean = decodedText.trim().toUpperCase();
          if (!clean) return;
          const now = Date.now();
          if (lastScanRef.current.code === clean && now - lastScanRef.current.at < 1800) {
            return;
          }
          lastScanRef.current = { code: clean, at: now };
          playBeep();
          try {
            if (navigator.vibrate) navigator.vibrate(50);
          } catch {
            // ignore
          }
          onDetectedRef.current(clean);
        },
        () => {
          // ignore per-frame miss
        },
      )
      .then(() => {
        if (!active || !scanner) return;
        setStarting(false);
        try {
          const caps = scanner.getRunningTrackCameraCapabilities();
          setTorchSupported(Boolean(caps.torchFeature().isSupported()));
        } catch {
          setTorchSupported(false);
        }
      })
      .catch((err) => {
        if (!active) return;
        setStarting(false);
        const msg = err instanceof Error ? err.message : String(err);
        setErrorMsg(
          msg.toLowerCase().includes('permission') || msg.toLowerCase().includes('denied')
            ? 'Izin kamera ditolak. Aktifkan izin kamera di pengaturan browser HP.'
            : `Kamera tidak dapat dibuka: ${msg}`,
        );
      });

    return () => {
      active = false;
      const inst = scannerRef.current;
      scannerRef.current = null;
      if (inst) {
        try {
          if (inst.isScanning) {
            void inst
              .stop()
              .then(() => {
                try {
                  inst.clear();
                } catch {
                  // ignore
                }
              })
              .catch(() => {});
          } else {
            inst.clear();
          }
        } catch {
          // never throw synchronously in React cleanup
        }
      }
    };
  }, [regionId]);

  const handleToggleTorch = async () => {
    const inst = scannerRef.current;
    if (!inst || !torchSupported) return;
    try {
      const next = !torchOn;
      await inst.getRunningTrackCameraCapabilities().torchFeature().apply(next);
      setTorchOn(next);
    } catch {
      // ignore
    }
  };

  return (
    <div className="mt-4 rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-zinc-950 text-white overflow-hidden shadow-md">
      <div className="px-4 py-2.5 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold">
          <Camera className="w-4 h-4 text-indigo-400" />
          <span>Kamera Barcode &amp; QR • {mejaLabel}</span>
        </div>
        <div className="flex items-center gap-2">
          {torchSupported && (
            <button
              type="button"
              onClick={handleToggleTorch}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                torchOn
                  ? 'bg-amber-500 text-zinc-950'
                  : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
              }`}
            >
              <Flashlight className="w-3.5 h-3.5" />
              <span>{torchOn ? 'Flash ON' : 'Flash'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Tutup</span>
          </button>
        </div>
      </div>

      {errorMsg ? (
        <div className="p-5 flex items-center gap-2.5 text-xs text-rose-300 bg-rose-950/40">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      ) : (
        <div className="p-3">
          {starting && (
            <p className="text-xs text-zinc-400 text-center py-4">Membuka kamera belakang...</p>
          )}
          <div
            id={regionId}
            className="w-full max-w-md mx-auto min-h-[240px] rounded-xl overflow-hidden bg-zinc-900"
          />
          <p className="text-[11px] text-zinc-400 text-center mt-2">
            Arahkan garis barcode resi (Code-128 / 1D) atau QR ke kotak bidik di atas. Otomatis tersimpan saat terbaca.
          </p>
        </div>
      )}
    </div>
  );
};
