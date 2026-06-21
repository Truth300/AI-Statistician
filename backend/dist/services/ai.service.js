"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyzeResume = analyzeResume;
const openai_1 = __importDefault(require("openai"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
// Assuming usage of standard openai SDK but pointing to Azure endpoints
// The user needs to provide AZURE_OPENAI_API_KEY, AZURE_OPENAI_ENDPOINT, AZURE_OPENAI_API_VERSION, and AZURE_OPENAI_DEPLOYMENT_NAME in their .env
const azureOpenAiClient = new openai_1.default({
    apiKey: process.env.AZURE_OPENAI_API_KEY,
    baseURL: `${process.env.AZURE_OPENAI_ENDPOINT}/openai/deployments/${process.env.AZURE_OPENAI_DEPLOYMENT_NAME}`,
    defaultQuery: { 'api-version': process.env.AZURE_OPENAI_API_VERSION || '2024-02-15-preview' },
    defaultHeaders: { 'api-key': process.env.AZURE_OPENAI_API_KEY },
});
const SYSTEM_PROMPT = `
You are an expert AI Resume Statistician and Career Consultant. 
You will be provided with a user's CV/Resume and a Target Job Description.
Your task is to analyze the alignment between the CV and the Job Description and return a structured JSON response suitable for rendering a statistical dashboard.

You must output ONLY valid JSON matching this structure:
{
  "overallMatchScore": 85, // 0 to 100 integer
  "skillsAnalysis": {
    "matchingSkills": ["Python", "React", "AWS"],
    "missingSkills": ["Docker", "GraphQL"],
    "skillOverlapPercentage": 75 // 0 to 100 integer
  },
  "experienceAnalysis": {
    "yearsOfExperienceMatch": true, // true if CV meets/exceeds JD requirement
    "relevantExperienceScore": 80 // 0 to 100 integer
  },
  "strengths": [
    "Strong background in cloud architecture",
    "Extensive experience with modern JS frameworks"
  ],
  "weaknesses": [
    "Lack of containerization experience",
    "No proven leadership roles"
  ],
  "actionableRecommendations": [
    "Highlight your recent side project using Docker to address the missing containerization requirement.",
    "Consider taking a short course on GraphQL to be fully aligned."
  ]
}
`;
async function analyzeResume(cvText, jobDescription) {
    try {
        const response = await azureOpenAiClient.chat.completions.create({
            model: process.env.AZURE_OPENAI_DEPLOYMENT_NAME || '',
            messages: [
                { role: 'system', content: SYSTEM_PROMPT },
                {
                    role: 'user',
                    content: `CV Content:\n${cvText}\n\n---\n\nJob Description:\n${jobDescription}`
                }
            ],
            response_format: { type: "json_object" },
            temperature: 0.2,
        });
        const content = response.choices[0]?.message?.content;
        if (!content) {
            throw new Error("No content received from Azure OpenAI");
        }
        return JSON.parse(content);
    }
    catch (error) {
        console.error("Error analyzing resume with Azure OpenAI:", error);
        throw error;
    }
}
