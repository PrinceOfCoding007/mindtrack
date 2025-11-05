# 🚀 MindTrack Quick Start Guide

## ✅ What's Already Running

- **Backend**: http://localhost:8000 (using Groq API)
- **Frontend**: http://localhost:5173 (if `npm run dev` is running)

---

## 📝 How to Use

### 1. Open the App
Open your browser to: **http://localhost:5173**

### 2. Create an Account
- Click **"Register"** tab
- Enter any username and password (e.g., `test` / `test123`)
- Click **"Create Account"**

### 3. Start Chatting
- Type a message like: *"I'm feeling stressed today"*
- Click Send or press Enter
- The AI will respond using **Groq's Llama 3.1 70B model**

### 4. Trigger Reflection Mode
Try messages that trigger mindful reflection:
- *"I need some motivation"*
- *"I'm feeling anxious"*
- *"Can you give me advice?"*
- *"I'm sad"*

**Reflection mode will:**
- Show a full-screen calming overlay
- Display a breathing animation
- Show thoughtful quotes/poems/advice
- Give you options: Stay, Continue, Save to Journal, Replay

### 5. Voice Input (Optional)
- Click the 🎤 microphone button
- Speak your message
- It will transcribe using Whisper (if installed)

---

## 🎵 Add Piano Music (Optional)

For the full reflection experience:

1. Find a calm piano MP3 (2-3 mins)
2. Rename it to `piano.mp3`
3. Place it in: `web/public/assets/piano.mp3`

**Recommended tracks:**
- Erik Satie - Gymnopédie No.1
- Ludovico Einaudi - Nuvole Bianche
- Max Richter - On the Nature of Daylight

---

## 🔧 If Something's Wrong

### Frontend not loading?
```powershell
cd web
npm install
npm run dev
```

### Backend errors?
```powershell
cd backend
python -m uvicorn app.main:app --reload --port 8000
```

### Check backend health:
```powershell
curl http://localhost:8000/health
```

### View API docs:
Open: http://localhost:8000/api/docs

---

## 📊 Features to Test

### ✅ Working Now
- User registration & login
- Text-based chat
- AI responses via Groq API
- Emotion detection
- Reflection mode triggers
- Chat history
- Logout

### ⚠️ Needs Python Dependencies
- Voice input (needs Whisper)
- Voice output (needs pyttsx3)
- Advanced emotion detection (needs transformers)

### 🔄 To Install Full Features
```powershell
cd backend
pip install openai-whisper pyttsx3
```

---

## 🎯 Test Scenarios

### Normal Chat
```
You: "Hello!"
AI: Warm greeting + asks how you're doing
```

### Emotion Detection
```
You: "I'm really stressed about work"
AI: Empathetic response + possibly triggers reflection
```

### Reflection Trigger
```
You: "I need motivation"
AI: [REFLECTION MODE ACTIVATES]
- Full screen overlay
- Breathing circle
- Motivational quote
- Action buttons
```

### Save to Journal
```
1. Get a reflection
2. Click "📝 Save to Journal"
3. Go to Journal page
4. See saved reflection
```

---

## 🗺️ Navigation

- **Chat** (`/chat`) - Main conversation interface
- **Journal** (`/journal`) - View saved reflections
- **Settings** (`/settings`) - User preferences & logout

---

## 🔐 Accounts

Create as many test accounts as you want!
- All data stored locally in SQLite
- No email verification needed
- Simple username/password auth

---

## 💡 Tips

1. **Try different emotions**: sad, stressed, anxious, angry, calm
2. **Ask for content types**: "Tell me a poem", "Give me advice", "Inspire me"
3. **Use the manual trigger**: Click "Mindful Moment" button for instant reflection
4. **Save meaningful moments**: Use "Save to Journal" for important reflections
5. **Check your mood patterns**: Visit Journal to see your emotional journey

---

## 🎨 UI Features

- **Breathing Animation**: Calming visual during reflection
- **Typewriter Effect**: Thoughtful text reveal
- **Gradient Backgrounds**: Soothing color transitions
- **Action Buttons**: Stay, Continue, Save, Replay
- **Music Info Icon**: Shows when piano is playing (if file present)

---

## 🚨 Troubleshooting

### "Authentication failed"
- Make sure backend is running on port 8000
- Check browser console for errors

### Reflection mode not working
- Check backend logs
- Verify Groq API key is set in `backend/.env`

### No AI responses
- Verify Groq API key: `backend/.env`
- Check backend logs: should see "[+] Connected to Groq"

### Voice not working
- Install Whisper: `pip install openai-whisper`
- Microphone permission needed in browser

---

## 📞 Need Help?

1. Check backend logs in the terminal
2. Check browser console (F12 → Console tab)
3. Verify both servers are running
4. Try creating a fresh account

---

## 🎉 Enjoy Your Wellness Journey!

MindTrack is your personal, private AI companion for emotional wellness.
All data stays on your machine. No tracking. No cloud sync.

**Your mind, your data, your peace.** 🧘
