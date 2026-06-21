'use client';

interface RingChartProps {
  score?: number;
}

export default function RingChart({ score = 78 }: RingChartProps) {
  const size = 250;
  const strokeWidth = 25;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * 0.15; // To create a gap/segment
  const fillCircumference = (score / 100) * (circumference * 0.85);

  return (
    <div style={{ position: 'relative', width: size, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width={size} height={size} style={{ position: 'absolute', transform: 'rotate(-90deg)' }}>
        <defs>
          <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#800080" /> {/* Purple */}
            <stop offset="33%" stopColor="#ff1493" /> {/* Pink */}
            <stop offset="66%" stopColor="#ffa500" /> {/* Orange */}
            <stop offset="100%" stopColor="#ffff00" /> {/* Yellow */}
          </linearGradient>
          <filter id="glow-ring">
            <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        {/* Background ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth={strokeWidth}
        />

        {/* Foreground colored ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#ringGrad)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${fillCircumference} ${circumference}`}
          style={{ filter: 'url(#glow-ring)', transition: 'stroke-dasharray 1s ease-in-out' }}
        />
      </svg>
      
      {/* Central multi-line horizontal bar stack */}
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '8px', width: '50%' }}>
        <div style={{ width: '100%', height: '8px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '4px' }}>
          <div style={{ width: '80%', height: '100%', backgroundColor: '#ff1493', borderRadius: '4px', boxShadow: '0 0 8px rgba(255, 20, 147, 0.5)' }} />
        </div>
        <div style={{ width: '100%', height: '8px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '4px' }}>
          <div style={{ width: '60%', height: '100%', backgroundColor: '#ffa500', borderRadius: '4px', boxShadow: '0 0 8px rgba(255, 165, 0, 0.5)' }} />
        </div>
        <div style={{ width: '100%', height: '8px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '4px' }}>
          <div style={{ width: '40%', height: '100%', backgroundColor: '#ffff00', borderRadius: '4px', boxShadow: '0 0 8px rgba(255, 255, 0, 0.5)' }} />
        </div>
        <div style={{ textAlign: 'center', marginTop: '4px', color: '#fff', fontWeight: 'bold', fontSize: '1.2rem' }}>{score}%</div>
        <div style={{ textAlign: 'center', color: '#4A5568', fontSize: '0.8rem', textTransform: 'uppercase' }}>Match</div>
      </div>
    </div>
  );
}
