import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini if the API key is present
  let ai: GoogleGenAI | null = null;
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
    try {
      ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
      console.log("Gemini API initialized successfully.");
    } catch (e) {
      console.error("Failed to initialize Gemini API:", e);
    }
  } else {
    console.warn("GEMINI_API_KEY not found or is default. Chat fallback will be used.");
  }

  // Resume data to feed Gemini's system instruction
  const resumeContext = `
PERSONAL PROFILE:
Name: MD ALAHI MONDOL
Contact: +880 1770 340226
Email: mondolmdalahe1880@gmail.com
Address: 47/07 West Razabazar, Farmget Dhaka 1215
Biography: A Master's student in Development Studies (Economics) with practical experience in healthcare compliance, clinic management, and community outreach. Dedicated to applying analytical abilities and technical knowledge to support organizational goals and promote health and well-being in dynamic environments. 

EDUCATION:
- Master of Social Science in Psychology, University of Dhaka | CGPA 3.10/4.00 | 2023
- Bachelor of Social Science in Psychology, University of Dhaka | CGPA: 2.96/4.00 | 2022
- Higher Secondary Certificate (HSC) in Arts, Lalmonirhat Government College | GPA: 3.50/5.00 | 2018
- Secondary School Certificate (SSC) in Science, Fhulkha Adarsha High School | GPA: 4.00/5.00 | 2016

PROFESSIONAL EXPERIENCE:
1. Business Development Manager at Surjer Hashi Network (USAID Base Organization) | Dhaka, Bangladesh | July 2025 - present:
   - Oversaw business operations and client engagement activities to enhance clinic service delivery and revenue growth.
   - Developed and maintained partnerships with local organizations and community leaders to expand patient outreach and service access.
   - Conducted regular field visits to assess community health needs, monitor service quality, and identify opportunities for new health initiatives.
   - Led awareness sessions and promotional campaigns to increase utilization of clinic services among underserved populations.
   - Prepared and submitted daily operational and performance reports, ensuring data accuracy through the clinic’s MIS system.
   - Achieved a 97% client satisfaction rate by ensuring efficient service delivery and responsive follow-up mechanisms.

2. Junior Officer - Field Performance Verification at Surjer Hashi Network (USAID Base Organization) | Dhaka, Bangladesh | April 2024 - June 2025:
   - Conducted comprehensive healthcare compliance audits for clinic operations and service standards.
   - Evaluated clinic performance metrics to ensure strict adherence to quality healthcare standards.
   - Prepared detailed performance audit reports to support data-driven management strategic decisions.
   - Implemented targeted process enhancements to increase service efficiency and patient satisfaction.
   - Counseled low and middle-income patients to ensure healthcare access and organized free health campaigns nationwide to promote Surjer Hashi Clinics and increase revenue.

3. Sales Representative at Palok Publishers | February 2021 - March 2023:
   - Drove book sales growth through targeted client communication and strategic promotional activities.
   - Engaged directly with customers to understand needs and recommend relevant educational publications.
   - Organized off-site sales events and managed product displays to maximize brand visibility.
   - Maintained accurate digital sales records and coordinated efficient inventory management processes.

4. Program Organizer - Medical Camps at Bangladesh Renesha Development Society | January 2019 - December 2021:
   - Planned and executed medical camp initiatives benefiting over one thousand community members.
   - Led participatory health awareness sessions to improve public knowledge and program participation.
   - Coordinated all event logistics and volunteer teams to ensure seamless camp operation delivery.
   - Managed medical supplies distribution chain, ensuring timely availability for all camp attendees.

KEY ACHIEVEMENTS:
- Improved clinic revenue by 15% through comprehensive compliance auditing and process evaluation.
- Increased book sales by 20% within one month through targeted client communication strategies.
- Executed over 10 medical camps directly benefiting more than 1,000 community members.
- Achieved high volunteer engagement rates leading to seamless medical camp event operations.

SKILLS & SPECIALTIES:
- Operations & Clinic Management: Clinic Operations Management, Process Improvement, Loan Portfolio Management, Inventory Management, Data Entry.
- Compliance & Analytics: Healthcare Compliance, Performance Auditing, Compliance Reporting, Data Analysis & Reporting.
- Psychology & People: Client Relations & Sales, Team Leadership & Training, Stakeholder Communication, Problem Resolution, Client Screening & Assessment, Collections & Arrears Management, Mental Health Counseling.
- Technical Skills: MS Office Suite (Word, Excel, PowerPoint), compliance frameworks, healthcare metrics.

CERTIFICATIONS & TRAINING:
- "Happiness and Me" Mental Health Training | Dhaka University | 2023
- Chemical Hazard Safety Training | IFSS, Mirpur-10, Dhaka | 2023
- Scout Basic Course: Team & Office Management | Kamalapur, Dhaka | 2022
- Professional Driving License: Medium & light | BMSMTTC, Technical, Dhaka | 2023
`;

  // API Endpoint for Career Agent Chat
  app.post("/api/chat", async (req, res) => {
    const { message, history } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    // Static responsive answer fallback if Gemini key is missing
    if (!ai) {
      console.log("No Gemini API client initialized. Running heuristic fallback responder.");
      // Simple answers derived from the resume
      const lowerMsg = message.toLowerCase();
      let reply = "Hello! I am Md Alahi Mondol's interactive workspace assistant. Right now, my Gemini AI engine is running in sandbox fallback mode. Let me provide some info from my records:\n\n";

      if (lowerMsg.includes("experience") || lowerMsg.includes("work") || lowerMsg.includes("job")) {
        reply += "I have over 3 years of clinical and field experience! Currently, I work as a **Business Development Manager at Surjer Hashi Network** (USAID Base), where I manage clinic operations and community partnerships. Previously, I was a Junior Officer for Field Performance Verification and coordinated safety audits and patient outreach.";
      } else if (lowerMsg.includes("education") || lowerMsg.includes("study") || lowerMsg.includes("university") || lowerMsg.includes("psychology")) {
        reply += "I graduated from the renowned **University of Dhaka** with both a **Master of Social Science (CGPA 3.10)** and a **Bachelor of Social Science (CGPA 2.96) in Psychology**. I am currently also pursuing a Master's in Development Studies (Economics) to blend psychology with community health economics!";
      } else if (lowerMsg.includes("skills") || lowerMsg.includes("expert")) {
        reply += "My core expertise lies in **Healthcare Compliance, Clinic Operations, Auditing, and Client Engagement**. I also leverage my psychological background for stakeholders communication, team training, and dispute resolution.";
      } else if (lowerMsg.includes("contact") || lowerMsg.includes("email") || lowerMsg.includes("phone")) {
        reply += "You can reach me instantly at **+880 1770 340226** or send me an email at **mondolmdalahe1880@gmail.com**. My office is located at Farmgate, Dhaka!";
      } else if (lowerMsg.includes("achievement") || lowerMsg.includes("revenue") || lowerMsg.includes("success")) {
        reply += "My key achievements include **increasing clinic revenue by 15%** through performance audits, organizing medical camps that served over 1,000 rural residents, and boosting Book Sales by 20% during publisher sales campaigns.";
      } else {
        reply += "I'd love to chat more about operations optimization, psychology, or healthcare development. Feel free to contact me at **mondolmdalahe1880@gmail.com** or **+8801770340226**, or type 'experience', 'education', or 'skills' for quick summaries!";
      }

      return res.json({ text: reply });
    }

    try {
      // Build conversation structures
      const systemInstruction = `
You are the AI Career Agent for "MD ALAHI MONDOL", a highly accomplished Psychology and Development Studies graduate who works as a Business Development Manager in Healthcare Operations (USAID-partnered Surjer Hashi Network) in Dhaka, Bangladesh.
Your task is to answer professional questions from recruiters, stakeholders, and visitors visiting his dynamic website portfolio.

RULES:
1. Always speak on behalf of Alahi in a warm, enthusiastic, highly capable, and expert tone, or represent yourself as Alahi's Smart Digital Agent. You can say "I" or "Alahi".
2. Use the provided resume context to give highly specific, accurate facts. NEVER make up experiences or credentials.
3. Be concise and format your answers with clean markdown (bullet points, bold highlights) for superior readability.
4. If asked about technologies or programming, explain that while he is an expert in data systems (MIS, MS Office Suite, clinical compliance reporting), this portfolio is a display of stunning design craft designed together with creative developers to prove how psychology, analytical data, and human-centric design merge to build exceptional clinic products.
5. Emphasize how his background in Psychology (University of Dhaka) makes him uniquely capable of clinic operations management, dealing with patients, team training, and strategic compliance.

Here is Alahi's Official CV Details:
${resumeContext}
`;

      const contents = history ? [...history, { role: "user", parts: [{ text: message }] }] : message;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      return res.json({ text: response.text || "I apologize, I processed your query but generated an empty response. Please try again!" });
    } catch (err: any) {
      console.error("Gemini query error:", err);
      return res.status(500).json({ error: "Something went wrong while talking to Gemini. Fallback query failed." });
    }
  });

  // Serve static assets and hook up Vite Dev Server
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running in ${process.env.NODE_ENV || "development"} mode on http://0.0.0.0:${PORT}`);
  });
}

startServer();
