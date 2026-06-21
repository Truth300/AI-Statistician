export interface AIAnalysisResult {
  overallMatchScore: number;
  skillsAnalysis: {
    matchingSkills: string[];
    missingSkills: string[];
    skillOverlapPercentage: number;
  };
  experienceAnalysis: {
    yearsOfExperienceMatch: boolean;
    relevantExperienceScore: number;
  };
  strengths: string[];
  weaknesses: string[];
  actionableRecommendations: string[];
}
