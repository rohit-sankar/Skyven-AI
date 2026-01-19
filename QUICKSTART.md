# 🚀 Quick Start - Whisper Voice Assistant

## Install & Run (2 Commands)

### Windows:
```powershell
# 1. Start Whisper Server (installs automatically)
start-whisper-server.bat

# 2. In a NEW terminal, start your web server
start-server.bat
```

### Mac/Linux:
```bash
# 1. Make scripts executable
chmod +x start-whisper-server.sh

# 2. Start Whisper Server
./start-whisper-server.sh

# 3. In a NEW terminal, start your web server
./start-server.sh
```

## ✅ That's It!

Open your browser and:
- Works in **Safari** now! 🎉
- Works in Chrome, Firefox, Edge
- Click mic → Speak → Get results
- No more browser Speech API limitations

## 📋 What Changed

| Before | After |
|--------|-------|
| `ai-chat.js` (Browser API) | `ai-chat-whisper.js` (Whisper) |
| Chrome/Edge only | **All browsers** |
| Safari ❌ | Safari ✅ |

## 🔍 Check If It's Working

1. **Whisper server running?**
   - Terminal shows: `Starting Whisper server on port 5000`
   - Visit: http://localhost:5000/health
   - Should show: `{"status": "healthy", "model_loaded": true}`

2. **Browser shows:**
   - `✅ Whisper transcription ready!`
   - Click mic icon
   - Should say: `🎤 Recording... Click mic again to stop.`

3. **Test it:**
   - Click mic
   - Say: "Take me to floor 25"
   - Click mic again to stop
   - Wait 2-3 seconds
   - Should see your text and AI response

## ⚠️ Common Issues

### "Whisper Server Not Running"
→ Start `start-whisper-server.bat` first, wait for "Starting Whisper server on port 5000"

### "Port 5000 in use"
→ Close other apps using port 5000, or change port in `whisper_server.py`

### First run is slow
→ Model downloads (~140MB) - only happens once!

### Safari still not working?
→ Check your HTML file uses `ai-chat-whisper.js` not `ai-chat.js`

## 📞 Need More Help?

Read the full guide: `WHISPER_SETUP.md`

---

**You're done! 🎊 Voice assistant now works everywhere, including Safari!**
