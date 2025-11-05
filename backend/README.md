# MindTrack Backend

Local-first emotional wellness AI companion backend built with FastAPI.

## 🚀 Quick Start

### Prerequisites

- Python 3.9+
- [Ollama](https://ollama.ai) installed and running
- FFmpeg (for audio processing)

### Installation

1. **Create virtual environment**
```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate
```

2. **Install dependencies**
```bash
pip install -r requirements.txt
```

3. **Install Ollama models**
```bash
# Install Llama 3 (recommended) or Mistral
ollama pull llama3
# OR
ollama pull mistral
```

4. **Configure environment**
```bash
cp .env.example .env
# Edit .env with your preferences
```

5. **Initialize database**
```bash
python -m app.db.init_db
```

6. **Run server**
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Server will be available at: `http://localhost:8000`
API docs: `http://localhost:8000/api/docs`

## 📁 Project Structure

```
backend/
├── app/
│   ├── main.py              # FastAPI application
│   ├── api/                 # API route handlers
│   │   ├── auth.py          # Authentication endpoints
│   │   ├── chat.py          # Chat & reflection endpoints
│   │   ├── journal.py       # Journal CRUD
│   │   └── mood.py          # Mood tracking & analytics
│   ├── services/            # AI/ML services (all local)
│   │   ├── nlp_emotion.py   # Emotion detection
│   │   ├── stt_whisper.py   # Speech-to-text
│   │   ├── tts_local.py     # Text-to-speech
│   │   ├── ollama_llm.py    # LLM responses
│   │   └── reflection_engine.py  # Reflection mode logic
│   ├── db/                  # Database models & session
│   ├── schemas/             # Pydantic schemas
│   └── core/                # Settings & auth
└── requirements.txt
```

## 🔧 Configuration

### AI Models

All models run **locally** - no cloud APIs required:

- **LLM**: Ollama (Llama 3 / Mistral)
- **STT**: OpenAI Whisper (tiny/base/small)
- **TTS**: pyttsx3 (system voices)
- **Emotion**: HuggingFace DistilBERT

### Reflection Mode

Automatically triggers when:
- Negative emotion detected (sadness, stress, anxiety)
- User asks for motivation/advice/poem
- Manual "Mindful Moment" button

Music plays **ONLY** during reflection mode.

## 📊 Database Schema

### Users
- Basic auth (username, password)
- Preferred language (en, hi, pa)

### Messages
- Chat history
- Detected emotion & language
- Reflection flag

### Journal Entries
- User reflections
- Saved mindful moments

### Mood Logs
- Emotional tracking over time
- Trend analysis

## 🔐 Authentication

Uses JWT tokens for local auth. No external auth services.

## 🌐 API Endpoints

### Auth
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Chat
- `POST /api/chat/message` - Send message (text or voice)
- `POST /api/chat/reflection` - Trigger mindful moment
- `GET /api/chat/history` - Get chat history

### Journal
- `POST /api/journal/entries` - Create entry
- `GET /api/journal/entries` - List entries
- `GET /api/journal/stats` - Get statistics

### Mood
- `POST /api/mood/log` - Log mood
- `GET /api/mood/trends` - Analyze trends
- `GET /api/mood/summary` - Get summary

## 🧪 Testing

```bash
# Run tests (when implemented)
pytest

# Check API health
curl http://localhost:8000/health
```

## 📝 Notes

- First run will download HuggingFace models (~500MB)
- Whisper models download on first use
- SQLite database created automatically
- All data stored locally

## 🔜 Future Enhancements

- Cloud deployment support
- Mobile app integration
- Advanced analytics
- Multi-user support
