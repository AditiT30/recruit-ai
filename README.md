### 🚀 RecruitAI: Next-Gen Agentic Recruitment Workflow

RecruitAI is an end-to-end AI-powered hiring platform designed to eliminate the bottlenecks of traditional recruitment. By leveraging an agentic workflow powered by Anthropic’s Claude and a realistic voice interface via the Murf Falcon API, this project automates everything from candidate screening to initial voice-based interactions.

### 🌟 Key Features

🎙️ AI Voice Agent (Murf Falcon Integration): Unlike standard text-based bots, RecruitAI features a lifelike voice interface. Using the Murf Falcon API, the system conducts preliminary candidate screenings with high-fidelity, natural-sounding speech, making the candidate experience more engaging.

🧠 Intelligence Layer (Claude Integration): The core decision-making and resume parsing are powered by Claude. I chose Claude for its superior reasoning capabilities, high context window (perfect for long resumes/JDs), and nuanced understanding of human conversation.

🔐 Secure Authentication (Clerk): Implemented Clerk to handle multi-tenant authentication, ensuring recruiters have secure, private access to their specific candidate pools and data.

🐘 Scalable Infrastructure (Neon DB): Leveraging Neon’s serverless PostgreSQL, the platform benefits from instant branching and autoscaling, ensuring candidate data is stored reliably and retrieved with ultra-low latency.

🤖 Agentic Workflow: The application isn't just a series of scripts; it's a workflow where AI agents autonomously parse job descriptions, match candidate profiles, and generate personalized interview questions based on skill gaps.

📊 Smart Shortlisting: Automates the "top of the funnel" by scoring candidates based on semantic relevance rather than just keyword matching.

### 🛠️ Tech Stack

LLM Engine: Anthropic Claude (Reasoning, Extraction, & Dialogue)

Voice Synthesis: Murf Falcon API (Low-latency, ultra-realistic voice generation)

Database: Neon DB

Authentication: Cline

Data Processing: PDF parsing, JSON structured output for ATS integration

### 🧠 Challenges & Learnings

Building a multi-modal AI agent comes with unique engineering hurdles. Here’s how I tackled the most significant ones during the development of RecruitAI:

⏳ 1. Bridging the "Latency Gap" (Claude ↔ Murf Falcon)
Challenge: Generating a high-quality screening script with Claude and then synthesizing it into lifelike audio via Murf Falcon can create a "lag" that ruins the user experience.

Solution: I implemented an asynchronous streaming architecture. While Claude generates the initial segments of the interview script, the application begins pre-fetching the voice synthesis for the "Intro" and "Initial Question." This parallel processing ensures the candidate isn't waiting in silence while the models think.

🔐 2. Managing State in a Stateless Environment (Clerk + Neon)
Challenge: Keeping track of an active "Voice Interview" session while ensuring the data remains secure and tied to the right recruiter.

Solution: I used Clerk’s metadata to store session identifiers and mapped them to temporary tables in Neon DB. This allowed the AI agent to maintain "memory" of the conversation flow without compromising the security of the primary candidate database.

📝 3. Prompt Engineering for Structured Data
Challenge: LLMs can sometimes be verbose, but the Murf Falcon API needs concise, natural-sounding strings to produce the best audio quality.

Solution: I developed a multi-stage prompt chain for Claude. The first stage analyzes the resume, and the second "distills" those insights into a conversational script, explicitly stripping out "LLM-isms" (like "Certainly! Here is your script...") to ensure the voice agent sounds like a human recruiter, not a bot.

### Flow Diagrams
![flow diagram](/public/diagram.png)
