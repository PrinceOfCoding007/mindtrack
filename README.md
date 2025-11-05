# 🧘 MindTrack

**Local-first, multilingual emotional wellness AI companion**

A privacy-focused mental wellness app that works completely offline with AI-powered emotional intelligence, mindful reflection moments, and soothing piano accompaniment.

## ✨ Key Features

### 🔒 **100% Local & Private**
- All AI processing happens on your device
- No cloud APIs, no data leaves your machine
- SQLite database stored locally

### 🧠 **Intelligent Emotional Support**
- Real-time emotion detection from text
- Multilingual support (English, Hindi, Punjabi)
- Context-aware AI responses via local LLM

### 🎵 **Mindful Reflection Mode**
- Automatically triggered during emotional distress
- Soft piano music during reflections
- Beautiful breathing animations
- Thoughtful quotes, poems, and advice

### 🎤 **Voice Interaction**
- Local speech-to-text (Whisper)
- Local text-to-speech (pyttsx3)
- No internet required

### 📝 **Personal Journal**
- Save meaningful conversations
- Track reflections over time
- Mood analytics and trends

## 🎯 Core UX Principle

**Normal chat = ✅ Silence**  
**Reflection mode = ✅ Soft piano fades in → thoughtful message → fades out → user choice**

Music plays **ONLY** during reflection moments, never during regular conversation.

## 🛠️ Tech Stack

### Backend
- **Framework**: FastAPI
- **Database**: SQLite + SQLAlchemy
- **LLM**: Ollama (Llama 3 / Mistral)
- **STT**: OpenAI Whisper (local)
- **TTS**: pyttsx3 (offline)
- **Emotion AI**: HuggingFace DistilBERT
- **Language Detection**: langdetect

### Frontend
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: TailwindCSS
- **State**: Zustand
- **Router**: React Router
- **Audio**: HTML5 Audio API

## 🚀 Quick Start

### Prerequisites

- **Python 3.9+**
- **Node.js 18+**
- **Ollama** ([Download](https://ollama.ai))
- **FFmpeg** (for audio processing)

### 1. Install Ollama & Models

```bash
# Install Ollama from https://ollama.ai

# Pull LLM model
ollama pull llama3
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Set up environment
cp .env.example .env

# Initialize database
python -m app.db.init_db

# Run backend server
uvicorn app.main:app --reload --port 8000
```

Backend will run at: `http://localhost:8000`  
API docs: `http://localhost:8000/api/docs`

### 3. Frontend Setup

```bash
cd web

# Install dependencies
npm install

# Set up environment
cp .env.example .env

# Run development server
npm run dev
```

Frontend will run at: `http://localhost:5173`

### 4. Add Piano Music

Place a soft piano MP3 file at:
```
web/public/assets/piano.mp3
```

Recommended: Calm, ambient piano (Erik Satie, Max Richter style)

## 📂 Project Structure

```
mindtrack/
├── backend/              # FastAPI backend
│   ├── app/
│   │   ├── api/         # REST API endpoints
│   │   ├── services/    # AI/ML services (all local)
│   │   ├── db/          # Database models
│   │   └── core/        # Settings & auth
│   └── requirements.txt
│
├── web/                 # React frontend
│   ├── src/
│   │   ├── pages/      # Chat, Journal, Settings
│   │   ├── components/ # Reusable UI components
│   │   ├── lib/        # API client & utilities
│   │   └── store/      # Zustand state management
│   └── package.json
│
└── docs/               # Documentation
    └── roadmap.md
```

## 🎨 UI Components

### Chat Interface
- Clean, modern chat bubbles
- Voice input button (microphone)
- "Mindful Moment" trigger button
- Emotion indicators
- Loading states

### Reflection Overlay
- Full-screen gradient background
- Breathing circle animation
- Typewriter text effect
- Music info indicator (only when playing)
- Action buttons:
  - 🧘 **Stay** - Pause and stay in calm mode
  - 💬 **Continue** - Resume normal chat
  - 📝 **Save to Journal** - Save reflection
  - 🔁 **Replay** - Play music + message again

### Journal Page
- Timeline view of entries
- Filter by reflections only
- Rich text display
- Emotion tags

### Settings Page
- Language preferences
- Voice selection
- Data export
- About information

## 🧪 Testing the App

1. **Start backend** (with Ollama running)
2. **Start frontend**
3. **Create account** at `/chat`
4. **Send a message**: "I'm feeling stressed"
5. **Watch reflection mode activate** with piano music
6. **Try voice input** by clicking microphone
7. **Save reflections** to journal
8. **Check mood trends** over time

## 📊 Database

All data stored locally in `backend/mindtrack.db`:

- **users** - User accounts
- **messages** - Chat history with emotion detection
- **journal_entries** - Saved reflections
- **mood_logs** - Emotional trend tracking

## 🔐 Security

- JWT tokens for authentication
- Passwords hashed with bcrypt
- All processing happens locally
- No external API calls
- No analytics or tracking

## 🌍 Multilingual Support

Currently supports:
- **English** (en)
- **हिंदी** (hi - Hindi)
- **ਪੰਜਾਬੀ** (pa - Punjabi)

Language auto-detected or manually set in preferences.

## 🎵 Reflection Mode Logic

### Triggers
1. **Emotion-based**: Detects sadness, stress, anxiety, fear
2. **Keyword-based**: User asks for motivation, advice, poem, quote
3. **Manual**: "Mindful Moment" button clicked

### Flow
1. ✅ Piano music fades in (2s)
2. ✅ AI generates thoughtful reflection
3. ✅ Text displays with typewriter effect
4. ✅ Breathing animation shows
5. ✅ Music fades out after completion (3s)
6. ✅ User chooses next action

**IMPORTANT**: Music **never** plays during normal conversation!

## 📝 Development Notes

### First Run
- HuggingFace models download automatically (~500MB)
- Whisper model downloads on first voice input
- Database tables created automatically

### Model Performance
- **Whisper tiny**: Fast, decent accuracy
- **Llama 3 8B**: Great responses, requires ~8GB RAM
- **Emotion classifier**: Near-instant inference

### Known Limitations
- TTS voices are system-dependent
- Whisper accuracy varies by accent
- LLM speed depends on hardware

## 🔜 Roadmap

See `docs/roadmap.md` for detailed plans:

- [ ] Mobile app (React Native)
- [ ] Cloud sync option
- [ ] Advanced mood analytics
- [ ] Group therapy mode
- [ ] Integration with wearables
- [ ] Custom reflection music

## 🤝 Contributing

This is a POC project. Contributions welcome!

1. Fork the repository
2. Create feature branch
3. Make changes
4. Test thoroughly
5. Submit pull request

## 📄 License

MIT License - feel free to use for personal projects

## 🙏 Acknowledgments

- **Ollama** - Local LLM infrastructure
- **OpenAI Whisper** - Speech recognition
- **HuggingFace** - Emotion classification models
- **FastAPI** - Modern Python web framework
- **React** - UI library

## 💬 Support

For issues or questions:
1. Check API docs at `/api/docs`
2. Review logs in terminal
3. Ensure Ollama is running
4. Verify all dependencies installed

---

**Built with ❤️ for mental wellness and privacy**

*Remember: All your data stays on your device. This is your safe space.*
