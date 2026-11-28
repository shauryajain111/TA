import type { TShirtColor } from '@/types/design';
import { cn } from '@/utils/cn';

interface TShirtMockupPreviewProps {
  color: TShirtColor;
  artworkDataUrl?: string | null;
  className?: string;
  showPrintBoxGuide?: boolean;
}

export function TShirtMockupPreview({
  color,
  artworkDataUrl,
  className,
  showPrintBoxGuide = false,
}: TShirtMockupPreviewProps) {
  const isBlack = color === 'black';
  const bodyFill = isBlack ? '#1C1D1F' : '#F6F6F2';
  const strokeColor = isBlack ? '#2E3033' : '#DCDCD6';
  const innerCollarFill = isBlack ? '#121315' : '#E5E5DF';
  const seamStroke = isBlack ? '#2A2C2F' : '#E4E4DE';

  return (
    <div
      className={cn(
        'relative flex items-center justify-center select-none overflow-hidden',
        className
      )}
    >
      {/* Realistic Vector Heavyweight Boxy Tee */}
      <svg
        viewBox="0 0 500 560"
        className="w-full h-full max-h-full object-contain drop-shadow-[0_12px_28px_rgba(25,25,25,0.10)]"
        aria-label={`${color} T-shirt front mockup`}
      >
        <defs>
          <linearGradient id={`teeShade-${color}`} x1="0" y1="0" x2="1" y2="0.8">
            <stop offset="0%" stopColor={isBlack ? '#26272A' : '#FFFFFF'} stopOpacity="0.45" />
            <stop offset="50%" stopColor={bodyFill} stopOpacity="0" />
            <stop offset="100%" stopColor={isBlack ? '#0F1012' : '#E0E0DA'} stopOpacity="0.45" />
          </linearGradient>
        </defs>

        {/* Main T-Shirt Silhouette */}
        <path
          d="M172 48 C192 78, 308 78, 328 48 L392 68 L468 156 L412 206 L378 168 L378 504 C378 514, 370 520, 360 520 L140 520 C130 520, 122 514, 122 504 L122 168 L88 206 L32 156 L108 68 Z"
          fill={bodyFill}
          stroke={strokeColor}
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Subtle Fabric Lighting Overlay */}
        <path
          d="M172 48 C192 78, 308 78, 328 48 L392 68 L468 156 L412 206 L378 168 L378 504 C378 514, 370 520, 360 520 L140 520 C130 520, 122 514, 122 504 L122 168 L88 206 L32 156 L108 68 Z"
          fill={`url(#teeShade-${color})`}
          pointerEvents="none"
        />

        {/* Back Neck / Inner Collar */}
        <path
          d="M172 48 C196 92, 304 92, 328 48 C302 60, 198 60, 172 48 Z"
          fill={innerCollarFill}
          stroke={strokeColor}
          strokeWidth="1.5"
        />

        {/* Ribbed Crew Collar */}
        <path
          d="M164 52 C192 104, 308 104, 336 52"
          fill="none"
          stroke={seamStroke}
          strokeWidth="6"
          strokeLinecap="round"
        />

        {/* Shoulder & Sleeve Seams */}
        <path
          d="M108 68 L122 168 M392 68 L378 168 M132 504 L368 504"
          fill="none"
          stroke={seamStroke}
          strokeWidth="1.2"
          strokeDasharray="3 3"
        />
      </svg>

      {/* Proportional Printable Chest Area Overlay (3:4 ratio matching 600x800 canvas) */}
      <div
        className={cn(
          'absolute flex items-center justify-center pointer-events-none',
          showPrintBoxGuide && 'border border-dashed border-primary-container/80 rounded-md'
        )}
        style={{
          top: '23%',
          left: '31.5%',
          width: '37%',
          height: '44%',
        }}
      >
        {artworkDataUrl ? (
          <img
            src={artworkDataUrl}
            alt="T-shirt artwork preview"
            className="w-full h-full object-contain"
          />
        ) : null}
      </div>
    </div>
  );
}
