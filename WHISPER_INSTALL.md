# 🎯 Whisper Installation Quick Reference

## One-Command Install (Recommended)

### Windows
```powershell
start-whisper-server.bat
```

### Mac/Linux
```bash
chmod +x start-whisper-server.sh && ./start-whisper-server.sh
```

That's it! The script will:
- ✅ Create virtual environment
- ✅ Install all dependencies
- ✅ Download Whisper model (~140MB)
- ✅ Start the server

## What You Need
- Python 3.8+
- 200MB free space
- Internet (for first download)

## Verify It Works
Visit: http://localhost:5000/health

Should see:
```json
{"status": "healthy", "model_loaded": true}
```

## Start Using
1. Keep Whisper server running
2. Start your web server (start-server.bat)
3. Open browser → Works in Safari! ✅

## Troubleshooting

**"Python not found"**  
→ Install from python.org

**"Port 5000 in use"**  
→ Change port in whisper_server.py line 111

**Slow first time**  
→ Normal! Model downloads once (~2 minutes)

## Files You Got
- `whisper_server.py` - The server
- `ai-chat-whisper.js` - Voice assistant with Whisper
- `requirements.txt` - Dependencies
- `start-whisper-server.bat/sh` - Startup scripts

## More Help
- Quick start: `QUICKSTART.md`
- Full guide: `WHISPER_SETUP.md`
- Migration info: `MIGRATION_SUMMARY.md`

---
**Ready to go! 🚀 Safari now supported!**
