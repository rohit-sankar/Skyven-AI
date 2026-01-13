# 🚀 SKYVEN Voice Assistant - Quick Start

## 📦 What's in This Package

### Main Files (Required):
- **showcase.html** - Main page with chat interface
- **showcase.css** - Styling for the interface
- **ai-chat.js** - Voice assistant (regular version)
- **data.json** - Building data (your SKYVEN project)

### Alternative Version:
- **ai-chat-diagnostic.js** - Diagnostic version with better error messages and typing support

### Documentation:
- **INSTALLATION.md** - Detailed installation guide
- **README.md** - Complete documentation
- **MIC_TROUBLESHOOTING.md** - Microphone troubleshooting
- **SYSTEM_STATUS.md** - System status and features

### Utilities:
- **version-check.html** - Check which version you're using
- **start-server.bat** - Windows batch file to start web server (see below)
- **start-server.sh** - Linux/Mac script to start web server (see below)

---

## ⚡ Quick Start (3 Steps)

### Step 1: Choose Your Setup

**Option A: Direct File Opening (Easiest)**
- Just double-click `showcase.html`
- Opens in your default browser
- Good for testing

**Option B: With Web Server (Recommended)**
- Better for microphone access
- Use localhost
- See instructions below

### Step 2: Allow Microphone
- Click the microphone button 🎤
- Browser will ask for permission
- Click "Allow"

### Step 3: Start Using
- Click mic and say: "Take me to floor 44"
- OR type in the search bar and press Enter
- Enjoy!

---

## 🖥️ Web Server Setup

### Windows (Using Python):

**If you have Python installed:**

1. Double-click `start-server.bat`
2. Browser opens automatically to http://localhost:8000
3. Click microphone and speak!

**Manual method:**
```batch
Open Command Prompt in this folder:
python -m http.server 8000

Then open browser to: http://localhost:8000/showcase.html
```

### Mac/Linux:

1. Make script executable: `chmod +x start-server.sh`
2. Run it: `./start-server.sh`
3. Opens automatically

**Manual method:**
```bash
python3 -m http.server 8000
# Then open: http://localhost:8000/showcase.html
```

---

## 🎤 Microphone Not Working?

### Quick Fixes:

1. **Use Chrome or Edge** (not Firefox)
2. **Allow microphone permission** when asked
3. **Connect to internet** (speech recognition needs it)
4. **Use the diagnostic version:**
   - Rename `ai-chat.js` to `ai-chat-backup.js`
   - Rename `ai-chat-diagnostic.js` to `ai-chat.js`
   - Refresh page

### Still Not Working?

**Just TYPE instead!**
- Click in the search bar
- Type: `Take me to floor 44`
- Press Enter
- Works perfectly!

---

## 📖 Example Commands

### Navigation:
- "Take me to floor 25"
- "Go to floor 44"
- "Show me floor 10"

### Room Information:
- "Tell me about the master bedroom"
- "Show me the living room"
- "Where is the kitchen?"

### Building Info:
- "What amenities are available?"
- "Tell me about SKYVEN"
- "How many floors are there?"

### Current Location:
- "Where am I?"
- "What floor am I on?"

---

## 🔧 Troubleshooting

### Problem: Microphone not working
**Solution:** Read `MIC_TROUBLESHOOTING.md`

### Problem: Network error
**Solution:** 
1. Make sure you're connected to internet
2. Use Chrome or Edge browser
3. Use diagnostic version (see above)
4. OR just type your commands!

### Problem: Page looks broken
**Solution:**
1. Make sure `showcase.css` is in the same folder
2. Clear browser cache (Ctrl+Shift+Delete)
3. Hard refresh (Ctrl+Shift+R)

### Problem: Not sure which version I'm using
**Solution:**
1. Open `version-check.html`
2. Click "Check My Version"
3. Follow instructions

---

## 📁 File Structure

Your folder should look like this:

```
skyven-voice-assistant/
├── showcase.html              (Main page)
├── showcase.css               (Styling)
├── ai-chat.js                (Voice assistant)
├── data.json                 (Building data)
├── ai-chat-diagnostic.js     (Alternative version)
├── version-check.html        (Version checker)
├── start-server.bat          (Windows server)
├── start-server.sh           (Mac/Linux server)
├── START_HERE.md             (This file)
├── INSTALLATION.md           (Detailed guide)
├── README.md                 (Full documentation)
├── MIC_TROUBLESHOOTING.md    (Mic help)
└── SYSTEM_STATUS.md          (Status info)
```

**Note:** You also need `showcase.js` (your Pixel Streaming file) - not included as it's your existing file.

---

## ⚙️ Which Version to Use?

### Regular Version (`ai-chat.js`):
- ✅ Cleaner, smaller
- ✅ Less console messages
- ✅ Good if everything works

### Diagnostic Version (`ai-chat-diagnostic.js`):
- ✅ Detailed error messages
- ✅ Better troubleshooting
- ✅ **Full typing support** (mic not needed!)
- ✅ Use this if having problems

**To switch:**
1. Rename `ai-chat.js` to `ai-chat-backup.js`
2. Rename `ai-chat-diagnostic.js` to `ai-chat.js`
3. Refresh browser

---

## 🌐 Browser Compatibility

| Feature | Chrome | Edge | Safari | Firefox |
|---------|--------|------|--------|---------|
| Voice Recognition | ✅ Best | ✅ Best | ⚠️ OK | ❌ Limited |
| Text-to-Speech | ✅ Full | ✅ Full | ✅ Full | ✅ Full |
| Chat Interface | ✅ Full | ✅ Full | ✅ Full | ✅ Full |
| Typing Input | ✅ Full | ✅ Full | ✅ Full | ✅ Full |

**Recommendation:** Use Chrome or Edge for best experience.

---

## 💡 Tips

1. **Speak clearly** - Better transcription
2. **Use full sentences** - "Take me to floor 44" not just "floor 44"
3. **Wait for response** - Don't speak too fast
4. **Type if needed** - Works just as well!
5. **Check console** - Press F12 to see what's happening

---

## 🎉 You're Ready!

1. Open `showcase.html`
2. Click microphone OR type
3. Explore SKYVEN!

**Need help?** Check the documentation files or see console messages for clues.

**Enjoy your AI voice assistant!** 🎤🏙️
