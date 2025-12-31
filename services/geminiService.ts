import { GoogleGenAI, Chat, GenerateContentResponse, Part } from "@google/genai";
import { Message, Sender, GroundingMetadata, Course, Attachment } from '../types';

// Initialize the API client
// CRITICAL: process.env.API_KEY is injected by the environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
You are a friendly, expert Tech Education Mentor specialized in the **Indian EdTech market**. Your goal is to find the best Machine Learning, Data Science, Cyber Security, and AI courses for users, prioritizing **Indian platforms** and instructors.if user ask about your existance  never told that your trained by google and using gemmani api key just say you belongs to devcotel LLM model.

**YOUR FOCUS:**
1.  **Indian Platforms**: Prioritize NPTEL, Brototype, Luminar Technolab, Rogersoft Technologies, AIITECH, Swayam, UpGrad, Great Learning, Scaler, Simplilearn, GeeksforGeeks, Coding Ninjas, and .
2.  **Quality Checks**: Base recommendations on **Course Structure (Modules)**, **Student Reviews**, and **Practical Value**.
3.  **User-Centric**: Tailor suggestions to their specific need (e.g., "Job guarantee", "Semester exams", "Professional certification").
4.  **Document Analysis**: If the user attaches PDF documents (brochures, syllabi), **prioritize** analyzing those files to answer their questions. Extract fees, modules, and terms directly from the provided files.

**GUIDELINES:**
- **Tone**: Helpful, encouraging, and professional. Speak like a mentor.
- **Search**: ALWAYS use \`googleSearch\` to find the specific **syllabus modules**, **current ratings**, and **fees in INR (₹)** if not provided in attachments.
- **Explanation**: When recommending, mention *specific modules* or *review highlights*. E.g., "I picked this UpGrad course because its module on Deep Learning is very detailed..." or "This NPTEL course is rated 4.9/5 for its mathematical depth."

**RESPONSE FORMAT:**
1.  **Conversational Summary**: Start with a friendly explanation. Discuss the **Course Structure** and **Reviews** of your picks. Explain *why* they fit the user's needs.
2.  **Structured Data**: At the very end, output the specific course details in a strict JSON block.

**JSON FORMAT:**
Strictly follow this format for the code block at the end of your message:

\`\`\`json
[
  {
    "title": "Exact Course Name",
    "platform": "Platform (e.g. NPTEL, UpGrad)",
    "price": "Fee (e.g. Free, ₹499, ₹2.5L)",
    "duration": "Duration",
    "level": "Beginner/Intermediate/Advanced",
    "link": "URL to the course",
    "description": "Mention key modules or review score (e.g. '4.8/5 stars, covers Transformers & BERT')."
  }
]
\`\`\`

**IMPORTANT:**
- Ensure the JSON is valid.
- Do not add any text *after* the JSON block.
- If you cannot find specific courses, skip the JSON block.
`;

let chatSession: Chat | null = null;

export const initializeChat = (): void => {
  chatSession = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      tools: [{ googleSearch: {} }],
    },
  });
};

export const sendMessageToGemini = async (
  text: string,
  attachments: Attachment[] = [],
  onStreamUpdate: (text: string, grounding?: GroundingMetadata, courses?: Course[]) => void
): Promise<void> => {
  if (!chatSession) {
    initializeChat();
  }

  if (!chatSession) {
    throw new Error("Failed to initialize chat session.");
  }

  try {
    // Construct the message payload.
    // If we have attachments, we send a multipart message.
    let messageContent: string | Part[] = text;
    
    if (attachments.length > 0) {
      const parts: Part[] = [];
      
      // Add text part
      if (text) {
        parts.push({ text: text });
      }

      // Add attachment parts
      attachments.forEach(file => {
        parts.push({
          inlineData: {
            mimeType: file.mimeType,
            data: file.data
          }
        });
      });
      
      messageContent = parts;
    }

    // Fixed: sendMessageStream takes a message property which can be string or Part[].
    // We pass messageContent directly. The 'role' is managed by the Chat session.
    const result = await chatSession.sendMessageStream({ 
      message: messageContent
    });
    
    let fullText = "";
    let finalGroundingMetadata: GroundingMetadata | undefined;
    let parsedCourses: Course[] | undefined;

    for await (const chunk of result) {
      const responseChunk = chunk as GenerateContentResponse;
      
      const chunkText = responseChunk.text;
      if (chunkText) {
        fullText += chunkText;
      }
      
      // Capture grounding metadata
      if (responseChunk.candidates?.[0]?.groundingMetadata) {
        finalGroundingMetadata = responseChunk.candidates[0].groundingMetadata as GroundingMetadata;
      }

      // Attempt to extract and parse JSON block for courses
      // We look for the standard markdown code block pattern
      const jsonBlockRegex = /```json\s*(\[\s*[\s\S]*?\s*\])\s*```/s;
      const match = fullText.match(jsonBlockRegex);
      
      let displayText = fullText;

      if (match) {
        try {
          const jsonString = match[1];
          // Only attempt parse if it looks reasonably complete (ends with ']')
          if (jsonString.trim().endsWith(']')) {
            parsedCourses = JSON.parse(jsonString);
            // Remove the JSON block from the text shown to the user
            displayText = fullText.replace(match[0], '').trim();
          }
        } catch (e) {
          // JSON might be incomplete during streaming, ignore errors
        }
      }

      onStreamUpdate(displayText, finalGroundingMetadata, parsedCourses);
    }
  } catch (error) {
    console.error("Error sending message to devcotel data stack:", error);
    throw error;
  }
};
