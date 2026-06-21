import styles from './RadialProgress.module.css';

interface RadialProgressProps {
  score: number;
  size?: number;
  strokeWidth?: number;
}

export default function RadialProgress({ score, size = 160, strokeWidth = 12 }: RadialProgressProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (score / 100) * circumference;

  let colorClass = styles.high;
  if (score < 50) colorClass = styles.low;
  else if (score < 75) colorClass = styles.medium;

  return (
    <div className={styles.container} style={{ width: size, height: size }}>
      <svg width={size} height={size} className={styles.svg}>
        <circle
          className={styles.bg}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
        />
        <circle
          className={`${styles.progress} ${colorClass}`}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div className={styles.textContainer}>
        <span className={styles.score}>{score}</span>
        <span className={styles.percent}>%</span>
      </div>
    </div>
  );
}
