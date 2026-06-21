'use client';

interface SkillItem {
  label: string;
  percent: number;
}

interface ProgressTableProps {
  skills?: SkillItem[];
}

export default function ProgressTable({ skills = [] }: ProgressTableProps) {
  if (skills.length === 0) {
    return <div style={{ color: '#4A5568', fontSize: '0.9rem' }}>No skill data available.</div>;
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' }}>
      {skills.map((item, idx) => (
        <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
            <span style={{ color: '#4A5568', fontWeight: 500 }}>{item.label}</span>
            <span style={{ color: '#fff', fontWeight: 600 }}>{item.percent}%</span>
          </div>
          <div style={{ width: '100%', height: '8px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
            <div 
              style={{ 
                width: `${item.percent}%`, 
                height: '100%', 
                background: 'linear-gradient(90deg, #f59e0b, #eab308)',
                boxShadow: '0 0 10px rgba(245, 158, 11, 0.5)',
                borderRadius: '4px'
              }} 
            />
          </div>
        </div>
      ))}
    </div>
  );
}
