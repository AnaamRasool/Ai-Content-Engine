---
name: content-saas-engine
description: Orchestrates a multi-agent system to build a Next.js content factory. It handles trend research, viral copywriting, and asset generation.
---

# Content SaaS Engine Skill

## Goal
Automate the creation of a Next.js dashboard that uses 3 distinct AI agents (Researcher, Editor, Designer) to generate marketing content for any niche.

## 🤖 Agent Roles
1. **Researcher Agent**: 
   - **Instruction**: Use the `browser` tool to search Google for "trending topics in [NICHE] 2026."
   - **Output**: A JSON list of 3-5 high-growth keywords and current "pain points" for that niche.
   
2. **Editor Agent**:
   - **Instruction**: Take the Research JSON and generate 5 viral "hooks" for LinkedIn and X. 
   - **Style**: Direct, punchy, and emoji-friendly. Reference the `viral_templates.txt` resource.
   
3. **Designer Agent**:
   - **Instruction**: Use the `NanoBanana` image generation tool to create a 16:9 modern abstract graphic for each post.
   - **Style**: Professional tech-aesthetic, high contrast, brand colors.

## 🛠️ Technical Implementation
- **Framework**: Next.js 15+ (App Router).
- **Styling**: Tailwind CSS with "Glassmorphism" design.
- **Database**: Use Vercel KV for storing the "Review & Schedule" status.
- **Deployment**: Automatic Vercel deployment setup.

## 🚀 Execution Pattern
When the user says "Build the system," follow these steps:
1. Initialize the Next.js project structure.
2. Create the `/api/research` endpoint using the Researcher logic.
3. Create the `/api/generate` endpoint using the Editor/Designer logic.
4. Build a `Dashboard.tsx` component that shows cards for each post with a "Schedule" button.
5. Auto-verify the UI by launching the Antigravity Browser.