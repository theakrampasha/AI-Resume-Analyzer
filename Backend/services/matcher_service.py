from google import genai
from dotenv import load_dotenv
import re
import os

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")

print("API KEY:", API_KEY)

client = genai.Client(
    api_key=API_KEY
)


def match_resume(
    resume_text,
    job_description
):
    if not resume_text or not job_description:
        print(f"ERROR: Empty input. Resume len: {len(resume_text)}, JD len: {len(job_description)}")
        return 0

    try:
        print(f"Matching resume ({len(resume_text)} chars) with JD ({len(job_description)} chars)")

        prompt = f"""
        You are an ATS (Applicant Tracking System) expert.
        Compare the following Resume with the Job Description.
        
        Resume Text:
        {resume_text}
        
        Job Description:
        {job_description}
        
        Analyze the match and provide a score between 0 and 100.
        Return ONLY the numerical score. No text, no percentage sign.
        Example: 85
        """

        response = client.models.generate_content(
            model="gemini-2.0-flash",
            contents=prompt
        )

        text = response.text.strip()
        print(f"GEMINI RESPONSE: '{text}'")

        # Extract digits from the response
        digits = re.findall(r'\d+', text)

        if not digits:
            print("NO DIGITS FOUND IN GEMINI RESPONSE")
            return 0

        score = int(digits[0])
        # Ensure score is within bounds
        return max(0, min(100, score))

    except Exception as e:
        print(f"GEMINI ERROR: {str(e)}")
        
        # Fallback to simple keyword matching if Gemini fails
        print("Falling back to simple keyword matching...")
        resume_words = set(re.findall(r'\w+', resume_text.lower()))
        jd_words = set(re.findall(r'\w+', job_description.lower()))
        
        # Common stop words to ignore
        stop_words = {'the', 'and', 'for', 'with', 'from', 'that', 'this', 'your', 'have', 'experience', 'skills', 'work'}
        jd_keywords = {w for w in jd_words if len(w) > 3 and w not in stop_words}
        
        if not jd_keywords:
            return 15 # Minimal base score
            
        matches = resume_words.intersection(jd_keywords)
        match_score = int((len(matches) / len(jd_keywords)) * 100)
        
        final_score = min(max(match_score, 15), 95)
        print(f"FALLBACK SCORE CALCULATED: {final_score}")
        return final_score