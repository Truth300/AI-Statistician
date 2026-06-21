'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { motion } from 'framer-motion';
import Dropzone from '@/components/resume/Dropzone';
import ModernDashboard from '@/components/resume/ModernDashboard';
import styles from './page.module.css';

export default function Home() {
  const [step, setStep] = useState(1);
  const [jobDescription, setJobDescription] = useState('');
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [user, setUser] = useState<any>(null);
  const supabase = createClient();

  useEffect(() => {
    const getUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user ?? null);
    };
    getUser();
  }, []);

  const handleNextStep = () => {
    if (step === 1 && resumeFile) setStep(2);
    else if (step === 2 && jobDescription) handleAnalyze();
  };

  const handlePrevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!jobDescription || !resumeFile) return;

    setIsAnalyzing(true);
    setStep(3);
    setSaveSuccess(false);
    setAnalysisResult(null);
    setError(null);
    
    try {
      const formData = new FormData();
      formData.append('cv', resumeFile);
      formData.append('jobDescription', jobDescription);

      const response = await fetch('http://localhost:8000/api/analyze', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        let errorMsg = 'Analysis failed. Please ensure the backend is running and keys are configured.';
        try {
          const errorData = await response.json();
          if (errorData && errorData.error) {
            errorMsg = errorData.error;
          }
        } catch (e) {
          // ignore json parse error
        }
        throw new Error(errorMsg);
      }

      const result = await response.json();
      setAnalysisResult(result);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred during analysis.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSaveResult = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;
      
      const response = await fetch('http://localhost:8000/api/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` })
        },
        body: JSON.stringify({
          cvHash: 'mock-cv-hash', // Would normally be generated from the file or returned by /api/analyze
          jobDescription,
          analysisData: analysisResult
        })
      });

      if (!response.ok) {
        throw new Error('Failed to save');
      }
      setSaveSuccess(true);
    } catch (error) {
      console.error(error);
      alert('Error saving result');
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    setAnalysisResult(null);
    setJobDescription('');
    setResumeFile(null);
    setSaveSuccess(false);
    setError(null);
    setStep(1);
  };

  return (
    <main className={styles.main}>
      {step === 1 && (
        <div className={styles.videoBackground}>
          <video autoPlay loop muted playsInline className={styles.videoElement}>
            <source src="/landingpage.mp4" type="video/mp4" />
          </video>
          <div className={styles.videoOverlay} />
        </div>
      )}

      {step < 3 && (
        <motion.header 
          className={styles.header}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <motion.div 
            className={styles.logoContainer}
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1, ease: "backOut" }}
          >
            <div className={styles.neonLogo}>∞</div>
          </motion.div>
          
          <motion.h1 
            className={styles.heroTitle}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            AGENT CV STATISTICIAN: Automated<br />Resume Analysis and Improvement
          </motion.h1>
          
          <motion.p 
            className={styles.heroSubtitle}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            Transform uploaded resumes into statistical dashboards, identify weaknesses, and<br />generate tailored improvement plans using advanced AI agents.
          </motion.p>
          
          <motion.div 
            className={styles.badges}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            <span className={styles.badge}>RESUMES ANALYZED: 15,234</span>
            <span className={styles.badge}>JOBS MATCHED: 8,765</span>
            <span className={styles.badge}>IMPROVEMENTS MADE: 11,090</span>
          </motion.div>
          
          <div className={styles.dynamicSub}>
            {step === 1 && 'Upload your resume below to begin.'}
            {step === 2 && 'Paste the job description you are targeting.'}
          </div>
        </motion.header>
      )}

      {step === 1 && (
        <motion.section 
          className={`dashboard-card ${styles.wizardSection}`}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
        >
          <div className={styles.stepIndicator}>Step 1 of 2</div>
          <h2>Upload Resume/CV</h2>
          <div className={styles.inputGroup}>
            <Dropzone 
              onFileSelect={setResumeFile} 
              selectedFile={resumeFile} 
              disabled={false} 
            />
          </div>
          <div className={styles.wizardActions}>
            <button 
              className={`btn-primary ${styles.nextBtn}`}
              onClick={handleNextStep}
              disabled={!resumeFile}
            >
              Next Step
            </button>
          </div>
        </motion.section>
      )}

      {step === 2 && (
        <motion.section 
          className={`dashboard-card ${styles.wizardSection}`}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className={styles.stepIndicator}>Step 2 of 2</div>
          <h2>Job Description</h2>
          <div className={styles.inputGroup}>
            <label htmlFor="job-description" className="text-muted">Paste the plain-text job description here...</label>
            <textarea
              id="job-description"
              className={styles.textarea}
              placeholder="e.g. We are looking for a Senior Frontend Engineer..."
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              disabled={isAnalyzing}
            />
          </div>
          <div className={styles.wizardActions}>
            <button className="btn-secondary" onClick={handlePrevStep}>
              Back
            </button>
            <button 
              className={`btn-primary ${styles.analyzeBtn}`}
              onClick={handleNextStep}
              disabled={!jobDescription || isAnalyzing}
            >
              Analyze Profile
            </button>
          </div>
        </motion.section>
      )}

      {step === 3 && (
        <section className={styles.resultsSection}>
          <div className={styles.resultsHeader} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {isAnalyzing ? (
              <h2><span className={styles.loader}>Analyzing with Azure Foundry IQ...</span></h2>
            ) : error ? (
              <h2><span style={{ color: '#dc143c' }}>Analysis Failed</span></h2>
            ) : (
              <>
                <h2>Analysis Complete</h2>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  {!user ? (
                    <button className="btn-secondary" disabled>Log in to save result</button>
                  ) : saveSuccess ? (
                    <button className="btn-secondary" style={{ color: 'lightgreen' }} disabled>Result Saved ✓</button>
                  ) : (
                    <button className="btn-secondary" onClick={handleSaveResult} disabled={isSaving}>
                      {isSaving ? 'Saving...' : 'Save Result'}
                    </button>
                  )}
                  <button className="btn-primary" onClick={handleReset}>Analyze Another</button>
                </div>
              </>
            )}
          </div>
          
          {error && !isAnalyzing && (
             <div className="dashboard-card isometric-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '3rem', border: '1px solid #dc143c' }}>
                <p style={{ color: '#dc143c', marginBottom: '1rem' }}>{error}</p>
                <button className="btn-secondary" onClick={() => { setStep(2); setError(null); }}>Go Back</button>
             </div>
          )}

          {!error && <ModernDashboard result={analysisResult} isLoading={isAnalyzing} />}
        </section>
      )}
    </main>
  );
}
