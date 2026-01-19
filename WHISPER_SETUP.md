# Faster Whisper Voice Assistant Setup Guide

## 🎯 Overview

This system replaces the browser's Speech Recognition API (which doesn't work on Safari) with **Faster Whisper**, a local AI-powered speech-to-text solution that works in **ALL browsers** (Chrome, Safari, Firefox, Edge, etc.).

## 📦 What's Included

- **whisper_server.py** - Python server using Faster Whisper for transcription
- **requirements.txt** - Python dependencies
- **start-whisper-server.bat** - Windows startup script
- **start-whisper-server.sh** - Mac/Linux startup script
- **ai-chat-whisper.js** - Updated frontend with audio recording (replaces ai-chat.js)

## 🚀 Quick Setup (3 Steps)

### Step 1: Install Python Requirements

#### Windows:
```bash
# Run the startup script (it will install everything automatically)
start-whisper-server.bat
```

#### Mac/Linux:
```bash
# Make the script executable
chmod +x start-whisper-server.sh

# Run it
./start-whisper-server.sh
```

### Step 2: Update Your HTML File

Replace the old `ai-chat.js` with the new Whisper version in your HTML file:

**Find this line:**
```html
<script src="ai-chat.js"></script>
```

**Replace with:**
```html
<script src="ai-chat-whisper.js"></script>
```

### Step 3: Start Everything

1. **Start the Whisper server first** (from Step 1)
   - Wait until you see: "Starting Whisper server on port 5000"
   - Keep this terminal window open

2. **Start your web server** (as usual)
   - Run `start-server.bat` or your normal server startup command

3. **Open your browser** and test!

## ✅ How It Works Now

### Before (Browser Speech API):
❌ Only worked in Chrome/Edge  
❌ Didn't work in Safari  
❌ Required specific browser permissions  
❌ Inconsistent across browsers  

### After (Faster Whisper):
✅ Works in **ALL browsers** (Chrome, Safari, Firefox, Edge)  
✅ More accurate transcription  
✅ Runs locally (no cloud APIs needed)  
✅ No browser-specific issues  
✅ Same microphone permission (standard getUserMedia)  

## 🔧 Technical Details

### Architecture:
```
Browser (Any)
   ↓
   Records audio using standard MediaRecorder API
   ↓
   Sends audio to local Whisper server
   ↓
Python Faster Whisper Server (localhost:5000)
   ↓
   Transcribes audio using AI
   ↓
   Returns text to browser
   ↓
AI chat system processes the text
```

### Model Information:
- **Default Model**: `base` (good balance of speed and accuracy)
- **Model Size**: ~140MB download on first run
- **Speed**: ~2-3 seconds for typical voice input
- **Accuracy**: Very high for English

### Change Model Size (Optional):
Edit `whisper_server.py` line 16:
```python
MODEL_SIZE = "base"  # Options: tiny, base, small, medium, large
```

- `tiny`: Fastest, least accurate (39MB)
- `base`: Balanced (140MB) **[DEFAULT]**
- `small`: More accurate (466MB)
- `medium`: Very accurate (1.5GB)
- `large`: Best accuracy (2.9GB)

## 🐛 Troubleshooting

### Error: "Whisper Server Not Running"

**Solution**: Start the Whisper server first
```bash
# Windows
start-whisper-server.bat

# Mac/Linux
./start-whisper-server.sh
```

Wait for: `Starting Whisper server on port 5000`

### Error: "Port 5000 already in use"

**Solution**: Change the port
1. Edit `whisper_server.py` - change the last line:
```python
app.run(host='0.0.0.0', port=5001, debug=False)  # Changed to 5001
```

2. Edit `ai-chat-whisper.js` - line 22:
```javascript
this.whisperServerUrl = 'http://localhost:5001';  // Match the port
```

### Microphone Permission Denied

1. Click the 🔒 lock icon in address bar
2. Find "Microphone" → Select "Allow"
3. Refresh the page

### Slow Transcription

- First run downloads the model (one-time, ~140MB)
- Subsequent runs are fast (~2-3 seconds)
- Consider using `tiny` model for speed
- Or use GPU acceleration (requires CUDA)

### GPU Acceleration (Optional, Advanced)

For faster transcription with NVIDIA GPU:

1. Install CUDA Toolkit
2. Install GPU version:
```bash
pip install faster-whisper[gpu]
```

3. Edit `whisper_server.py` line 24:
```python
model = WhisperModel(MODEL_SIZE, device="cuda", compute_type="float16")
```

## 📱 Browser Compatibility

| Browser | Status | Notes |
|---------|--------|-------|
| Chrome | ✅ Works | Full support |
| Safari (Mac/iOS) | ✅ Works | **Now supported!** |
| Firefox | ✅ Works | Full support |
| Edge | ✅ Works | Full support |
| Opera | ✅ Works | Full support |

## 🔐 Security & Privacy

- **100% Local**: No data sent to cloud
- **Private**: Audio processed on your machine
- **Secure**: No external API keys needed
- **Offline**: Works without internet (after model download)

## 📊 Performance

- **First run**: ~5-10 seconds (model download)
- **Subsequent runs**: ~2-3 seconds per query
- **Memory**: ~500MB RAM
- **CPU**: Any modern processor
- **Disk**: ~140MB for base model

## 🆘 Need Help?

### Check Server Status:
Visit: http://localhost:5000/health

Should show:
```json
{
  "status": "healthy",
  "model": "base",
  "model_loaded": true
}
```

### Check Server Logs:
Look at the terminal running `start-whisper-server.bat` for error messages

### Test Microphone:
The system will show detailed error messages if microphone access fails

## 🎉 Success Indicators

When everything is working:
1. Whisper server shows: `Starting Whisper server on port 5000`
2. Browser shows: `✅ Whisper transcription ready!`
3. Clicking mic → Records → Processes → Shows transcript
4. Works in Safari, Chrome, and all other browsers!

## 🔄 Updating

To update to a newer version:
```bash
pip install --upgrade faster-whisper flask flask-cors
```

## 📝 Files Modified

1. **Created**: `whisper_server.py`, `requirements.txt`, startup scripts
2. **Created**: `ai-chat-whisper.js` (new version)
3. **Modified**: Your HTML file (update script reference)
4. **Deprecated**: Old `ai-chat.js` (browser Speech API version)

## 💡 Tips

- Keep the Whisper server running while using the voice assistant
- The model downloads automatically on first run
- Clear speech works best (speak normally, not too fast)
- Background noise may affect accuracy
- Each recording processes when you click mic again to stop

---

**🎊 Congratulations!** Your voice assistant now works on **ALL browsers** including Safari!
