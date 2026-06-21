'use client';

import RadialGauge from '../charts/RadialGauge';
import ProgressTable from '../charts/ProgressTable';
import RingChart from '../charts/RingChart';
import { AIAnalysisResult } from '@/types/analysis';
import styles from './ModernDashboard.module.css';

interface DashboardProps {
  result?: AIAnalysisResult;
  isLoading?: boolean;
}

export default function ModernDashboard({ result, isLoading }: DashboardProps) {
  if (isLoading || !result) {
    return (
      <div className={styles.dashboardGrid}>
        <div className={`dashboard-card isometric-card ${styles.midLeft}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
          <div className="text-muted pulsing-text">Analyzing Growth Metrics...</div>
        </div>
        <div className={`dashboard-card isometric-card ${styles.topRight}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
           <div className="text-muted pulsing-text">Calculating Alignment...</div>
        </div>
        <div className={`dashboard-card isometric-card ${styles.bottomLeft}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
           <div className="text-muted pulsing-text">Extracting Skills...</div>
        </div>
        <div className={`dashboard-card isometric-card ${styles.bottomRight}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
           <div className="text-muted pulsing-text">Evaluating Experience...</div>
        </div>
        <div className={`dashboard-card isometric-card ${styles.analysisCard}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
           <div className="text-muted pulsing-text">Generating Recommendations...</div>
        </div>
      </div>
    );
  }

  // Map missing and matching skills to the ProgressTable format
  // We'll give matching skills 100% and missing 0% for visualization
  const mappedSkills = [
    ...result.skillsAnalysis.matchingSkills.map(s => ({ label: s, percent: 100 }))
  ];

  return (
    <div className={styles.dashboardGrid}>
      
      {/* Mid-Left Widgets: Two neon radial progress gauges */}
      <div className={`dashboard-card isometric-card ${styles.midLeft}`}>
        <div className={styles.cardHeader}>Experience Metrics</div>
        <div className={styles.gaugesContainer}>
          <div className="glow-orange" style={{ borderRadius: '50%' }}>
            <RadialGauge 
              percentage={result.skillsAnalysis.skillOverlapPercentage} 
              label={`${result.skillsAnalysis.skillOverlapPercentage}%`} 
              gradientColors={['#ffa500', '#ffff00']} 
              size={110}
            />
            <div style={{ textAlign: 'center', fontSize: '0.8rem', color: '#a0aec0', marginTop: '4px' }}>Skill Overlap</div>
          </div>
          <div className="glow-pink" style={{ borderRadius: '50%' }}>
            <RadialGauge 
              percentage={result.experienceAnalysis.relevantExperienceScore} 
              label={`${result.experienceAnalysis.relevantExperienceScore}%`} 
              gradientColors={['#ff1493', '#00ffff']} 
              size={110}
            />
             <div style={{ textAlign: 'center', fontSize: '0.8rem', color: '#a0aec0', marginTop: '4px' }}>Exp Match</div>
          </div>
        </div>
      </div>

      {/* Top-Right Circle: Segmented ring chart */}
      <div className={`dashboard-card isometric-card ${styles.topRight}`}>
        <div className={styles.cardHeader}>Overall Alignment</div>
        <RingChart score={result.overallMatchScore} />
      </div>

      {/* Bottom-Left Graph: Missing Skills */}
      <div className={`dashboard-card isometric-card ${styles.bottomLeft}`}>
        <div className={styles.cardHeader}>Missing Skills Gap</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', padding: '1rem 0' }}>
          {result.skillsAnalysis.missingSkills.length === 0 ? (
            <span className="text-muted">No major missing skills identified.</span>
          ) : (
            result.skillsAnalysis.missingSkills.map((skill, i) => (
              <div key={i} style={{ 
                padding: '6px 12px', 
                borderRadius: '16px', 
                border: '1px dashed #dc143c',
                color: '#dc143c',
                fontSize: '0.9rem',
                backgroundColor: 'rgba(220, 20, 60, 0.1)'
              }}>
                {skill}
              </div>
            ))
          )}
        </div>
      </div>

      <div className={styles.sideBySideRow}>
        {/* Bottom-Right List: Dense data table */}
        <div className={`dashboard-card isometric-card ${styles.bottomRight}`}>
          <div className={styles.cardHeader}>Skills Evaluation</div>
          <ProgressTable skills={mappedSkills} />
        </div>

        {/* Full-width Bottom: Strengths, Weaknesses & Improvements */}
        <div className={`dashboard-card isometric-card ${styles.analysisCard}`}>
          <div className={styles.cardHeader}>Profile Analysis & Recommendations</div>
          <div className={styles.analysisContent}>
            
            <div className={styles.analysisColumn}>
              <h3 style={{ color: '#4ade80' }}>Key Strengths</h3>
              <ul className={styles.strengthList}>
                {result.strengths.map((str, i) => (
                  <li key={i}>
                    <span className={styles.improvementText}>{str}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className={styles.analysisColumn}>
              <h3 style={{ color: '#f87171' }}>Areas for Improvement & Actions</h3>
              <ul className={styles.weaknessList}>
                 {result.weaknesses.map((wk, i) => (
                  <li key={`wk-${i}`}>
                    <strong style={{ color: '#f87171' }}>Weakness:</strong>
                    <span className={styles.improvementText}>{wk}</span>
                  </li>
                ))}
                 {result.actionableRecommendations.map((rec, i) => (
                  <li key={`rec-${i}`} style={{ marginTop: '0.5rem' }}>
                    <strong style={{ color: '#60a5fa' }}>Recommendation:</strong>
                    <span className={styles.improvementText}>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>
        </div>
      </div>

    </div>
  );
}
