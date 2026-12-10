import React, { useState, useEffect, useRef } from 'react';
import { Camera, RefreshCw, X, AlertCircle, Image as ImageIcon, Zap, Check } from 'lucide-react';

interface CameraCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (imageDataUrl: string) => void;
  onFallbackToGallery: () => void;
  language?: 'hi' | 'en';
}

export const CameraCaptureModal: React.FC<CameraCaptureModalProps> = ({
  isOpen,
  onClose,
  onCapture,
  onFallbackToGallery,
  language = 'en'
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorState, setErrorState] = useState<{
    type: 'PERMISSION_DENIED' | 'NOT_FOUND' | 'UNSUPPORTED' | 'GENERAL';
    message: string;
  } | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [hasMultipleCameras, setHasMultipleCameras] = useState<boolean>(false);
  const [isShutterFlashing, setIsShutterFlashing] = useState<boolean>(false);

  // Check available video devices
  useEffect(() => {
    if (!isOpen) return;
    if (navigator.mediaDevices?.enumerateDevices) {
      navigator.mediaDevices.enumerateDevices().then((devices) => {
        const videoDevices = devices.filter((d) => d.kind === 'videoinput');
        setHasMultipleCameras(videoDevices.length > 1);
      }).catch(() => {
        setHasMultipleCameras(false);
      });
    }
  }, [isOpen]);

  // Start Camera Stream
  const startCamera = async () => {
    setIsLoading(true);
    setErrorState(null);

    // Stop existing stream if any
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorState({
        type: 'UNSUPPORTED',
        message: language === 'hi' 
          ? 'आपके ब्राउज़र में सीधा कैमरा समर्थित नहीं है। कृपया गैलरी से फोटो चुनें।'
          : 'Direct camera access is not supported by this browser. Please upload from gallery.'
      });
      setIsLoading(false);
      return;
    }

    try {
      let stream: MediaStream;
      try {
        // Try ideal resolution with requested facing mode
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: facingMode },
            width: { ideal: 1920 },
            height: { ideal: 1080 }
          },
          audio: false
        });
      } catch (err) {
        // Fallback to basic video constraints
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false
        });
      }

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play().catch(() => {});
          setIsLoading(false);
        };
      }
    } catch (err: any) {
      console.warn('Camera Access Error:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setErrorState({
          type: 'PERMISSION_DENIED',
          message: language === 'hi'
            ? 'कैमरा अनुमति अस्वीकृत कर दी गई है। कृपया ब्राउज़र सेटिंग्स में कैमरा चालू करें या पुनः प्रयास करें।'
            : 'Camera permission was denied. Please allow camera access in your browser or try again.'
        });
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setErrorState({
          type: 'NOT_FOUND',
          message: language === 'hi'
            ? 'डिवाइस में कोई कैमरा नहीं मिला। कृपया गैलरी से फोटो अपलोड करें।'
            : 'No camera found on this device. Please upload from gallery instead.'
        });
      } else {
        setErrorState({
          type: 'GENERAL',
          message: err.message || (language === 'hi' ? 'कैमरा शुरू करने में त्रुटि हुई।' : 'Could not initialize camera.')
        });
      }
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    }

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, [isOpen, facingMode]);

  // Flip Camera (Front / Rear)
  const toggleCamera = () => {
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  };

  // Capture current frame from video to canvas
  const handleSnap = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    
    // Create high-resolution canvas
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Trigger shutter flash
    setIsShutterFlashing(true);
    setTimeout(() => setIsShutterFlashing(false), 200);

    // Draw video frame to canvas (mirror if front camera)
    if (facingMode === 'user') {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.95);

    // Stop streams & emit captured photo
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    onCapture(dataUrl);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-charcoal-950 rounded-3xl overflow-hidden border-2 border-antiqueGold-400 shadow-2xl flex flex-col">
        
        {/* Header Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-maroon-950/90 text-white border-b border-antiqueGold-500/40">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-antiqueGold-500/20 border border-antiqueGold-400/50 flex items-center justify-center">
              <Camera className="w-4 h-4 text-antiqueGold-300" />
            </div>
            <div>
              <h3 className="text-sm font-black font-marcellus text-parchment-100">
                {language === 'hi' ? 'लाइव कार्यशाला कैमरा' : 'Live Artisan Camera'}
              </h3>
              <p className="text-[10px] text-antiqueGold-200/80">
                {language === 'hi' ? 'उत्पाद को फ्रेम के केंद्र में रखें' : 'Center the handcrafted piece in frame'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-white/70 hover:text-white p-1.5 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Viewfinder Body */}
        <div className="relative aspect-4/3 sm:aspect-16/10 bg-black flex items-center justify-center overflow-hidden">
          
          {/* Shutter Flash Animation */}
          {isShutterFlashing && (
            <div className="absolute inset-0 bg-white z-30 animate-out fade-out duration-150 pointer-events-none" />
          )}

          {/* Video Stream Feed */}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover ${facingMode === 'user' ? '-scale-x-100' : ''}`}
          />

          {/* Viewfinder Overlay Guides */}
          {!errorState && !isLoading && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-6">
              {/* Center Framing Reticle */}
              <div className="w-4/5 h-4/5 border-2 border-dashed border-antiqueGold-400/70 rounded-2xl relative shadow-2xl">
                {/* Corner Accents */}
                <div className="absolute -top-1 -left-1 w-5 h-5 border-t-4 border-l-4 border-antiqueGold-300" />
                <div className="absolute -top-1 -right-1 w-5 h-5 border-t-4 border-r-4 border-antiqueGold-300" />
                <div className="absolute -bottom-1 -left-1 w-5 h-5 border-b-4 border-l-4 border-antiqueGold-300" />
                <div className="absolute -bottom-1 -right-1 w-5 h-5 border-b-4 border-r-4 border-antiqueGold-300" />
                
                {/* Lighting Tip */}
                <div className="absolute bottom-3 inset-x-0 mx-auto text-center">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-[11px] text-antiqueGold-200 font-bold border border-antiqueGold-400/40">
                    <Zap className="w-3 h-3 text-amber-300" />
                    {language === 'hi' ? 'अच्छी रोशनी में फोटो लें' : 'Ensure clear workshop lighting'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Loading Indicator */}
          {isLoading && !errorState && (
            <div className="absolute inset-0 bg-charcoal-950 flex flex-col items-center justify-center text-white gap-3 p-4">
              <RefreshCw className="w-8 h-8 text-antiqueGold-400 animate-spin" />
              <p className="text-xs font-bold text-antiqueGold-200">
                {language === 'hi' ? 'कैमरा शुरू हो रहा है...' : 'Accessing device camera...'}
              </p>
            </div>
          )}

          {/* Error State Overlay */}
          {errorState && (
            <div className="absolute inset-0 bg-charcoal-950/95 flex flex-col items-center justify-center text-white p-6 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-red-900/40 border border-red-500/50 flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-red-400" />
              </div>
              <div className="space-y-1 max-w-sm">
                <h4 className="text-sm font-black text-red-300 font-marcellus">
                  {language === 'hi' ? 'कैमरा लोड नहीं हो सका' : 'Camera Unavailable'}
                </h4>
                <p className="text-xs text-charcoal-300 leading-relaxed">
                  {errorState.message}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-2 w-full max-w-xs">
                {errorState.type === 'PERMISSION_DENIED' && (
                  <button
                    type="button"
                    onClick={startCamera}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-antiqueGold-500 hover:bg-antiqueGold-600 text-maroon-950 font-bold text-xs shadow-md transition-all cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>{language === 'hi' ? 'पुनः अनुमति मांगें' : 'Retry Permission'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onFallbackToGallery();
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 transition-all cursor-pointer"
                >
                  <ImageIcon className="w-4 h-4 text-antiqueGold-300" />
                  <span>{language === 'hi' ? 'गैलरी से फोटो चुनें' : 'Upload from Gallery'}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Action Controls Footer */}
        {!errorState && (
          <div className="p-4 bg-maroon-950/90 border-t border-antiqueGold-500/40 flex items-center justify-between gap-4">
            
            {/* Left: Gallery fallback button */}
            <button
              type="button"
              onClick={() => {
                onClose();
                onFallbackToGallery();
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <ImageIcon className="w-4 h-4 text-antiqueGold-300" />
              <span className="hidden sm:inline">
                {language === 'hi' ? 'गैलरी' : 'Gallery'}
              </span>
            </button>

            {/* Center: Large Snap Shutter Button */}
            <button
              type="button"
              id="btn-snap-photo-shutter"
              onClick={handleSnap}
              disabled={isLoading || Boolean(errorState)}
              className="flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-tr from-antiqueGold-500 via-amber-300 to-antiqueGold-400 hover:scale-105 active:scale-95 transition-all shadow-xl shadow-amber-500/30 border-4 border-maroon-950 ring-4 ring-antiqueGold-400/80 cursor-pointer disabled:opacity-50"
              title={language === 'hi' ? 'फोटो खींचें' : 'Take Snapshot'}
            >
              <div className="w-12 h-12 rounded-full border-2 border-maroon-900 flex items-center justify-center bg-white/30">
                <Camera className="w-6 h-6 text-maroon-950" />
              </div>
            </button>

            {/* Right: Switch Camera (Front/Rear) */}
            {hasMultipleCameras ? (
              <button
                type="button"
                onClick={toggleCamera}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors cursor-pointer"
                title={language === 'hi' ? 'कैमरा बदलें' : 'Switch Camera'}
              >
                <RefreshCw className="w-4 h-4 text-antiqueGold-300" />
                <span className="hidden sm:inline">
                  {language === 'hi' ? 'फ्लिप' : 'Flip'}
                </span>
              </button>
            ) : (
              <div className="w-16" />
            )}

          </div>
        )}

      </div>
    </div>
  );
};
