Real-Time Multi-Camera Face Detection Dashboard (WebRTC + Next.js)

Overview
This project is a "real-time multi-camera face detection dashboard" built using Next.js and WebRTC.  
It allows monitoring multiple camera streams simultaneously and detects faces in real-time, providing a visual dashboard interface.

Features
- Real-time face detection from multiple camera streams
- Modern web-based dashboard using Next.js and Tailwind CSS
- Supports multiple users / camera feeds
- Responsive UI with skeleton loaders and input forms

Tech Stack
- Frontend: Next.js, React, Tailwind CSS  
- Face Detection: face-api.js / TensorFlow.js  
- Real-time Streaming: WebRTC  

---

## Installation

1.  Clone the repository:
```bash
git clone https://github.com/KomalHundre/Real-Time-Multi-Camera-Face-Detection-Dashboard-WebRTC.git
cd Real-Time-Multi-Camera-Face-Detection-Dashboard-WebRTC

2.  Install dependencies:
npm install

3.  Create environment variables (if needed):
Create a .env.local file in the project root and add your environment variables,
for example:
NEXT_PUBLIC_API_KEY=your_api_key_here

4.  Run the development server:
npm run dev

Open your browser at http://localhost:3000
