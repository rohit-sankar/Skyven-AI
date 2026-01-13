# 🎤 Microphone Troubleshooting Guide

## Quick Fix (Most Common Issue)

### ✅ Use Chrome or Edge Browser
The microphone works BEST in:
- **Google Chrome** (Recommended)
- **Microsoft Edge** (Recommended)

**NOT recommended:**
- Firefox (limited speech recognition)
- Safari (works but less reliable)

---

## Step-by-Step Microphone Fix

### Step 1: Check Your Browser
1. Open Google Chrome or Microsoft Edge
2. Load your `showcase.html` file
3. Try the microphone

### Step 2: Grant Microphone Permission

**When you click the mic button for the first time:**

1. Browser will show a popup: **"Allow microphone access?"**
2. Click **"Allow"** or **"Yes"**
3. Try speaking again

**If you accidentally clicked "Block":**

**Chrome/Edge:**
1. Click the **lock icon** (or camera icon) in address bar
2. Find "Microphone"
3. Change from "Block" to "Allow"
4. **Refresh the page** (F5 or Ctrl+R)
5. Try microphone again

**Safari:**
1. Safari menu → Preferences
2. Go to "Websites" tab
3. Click "Microphone" in left sidebar
4. Find your site → Change to "Allow"
5. Refresh page

### Step 3: Check System Microphone

**Windows:**
1. Right-click speaker icon in taskbar
2. Click "Sounds"
3. Go to "Recording" tab
4. See if your microphone is listed and enabled
5. Speak into mic - green bars should move

**Mac:**
1. System Preferences → Sound
2. Click "Input" tab
3. Select your microphone
4. Speak - input level bars should move

### Step 4: Close Other Apps Using Microphone

**Apps that might block your mic:**
- Zoom
- Skype
- Discord
- Teams
- OBS Studio
- Other browser tabs using microphone

**Solution:** Close these apps, then try again

---

## Testing If Microphone Works

### Quick Test:
1. Open `showcase.html`
2. Open browser console (Press **F12**)
3. Click the microphone button
4. Look for these messages:

**Good Messages:**
```
🎤 Speech recognition started
```

**Problem Messages:**
```
Speech recognition error: not-allowed
→ You need to allow microphone access

Speech recognition error: no-speech  
→ Microphone is working but didn't hear you

Speech recognition not supported
→ Wrong browser - use Chrome or Edge
```

---

## Common Issues & Solutions

### Issue 1: "Microphone access denied"
**Solution:**
- Clear browser permissions
- Refresh page
- Click mic button again
- This time click "Allow"

**How to clear permissions:**
- Chrome: Settings → Privacy → Site Settings → Microphone → Find your site → Remove
- Then refresh and try again

### Issue 2: "No speech detected"
**Solution:**
- Speak louder
- Move closer to microphone
- Reduce background noise
- Check system microphone volume

### Issue 3: Button doesn't turn red when clicked
**Solution:**
- Check browser console (F12) for errors
- Make sure `ai-chat.js` file is loaded
- Verify using Chrome or Edge

### Issue 4: Text appears but no transcription
**Solution:**
- Speech recognition is not starting
- Check browser console for errors
- Verify microphone permissions
- Try different browser

### Issue 5: Works but transcription is wrong
**Solution:**
- Speak more clearly
- Reduce background noise
- Speak at normal pace (not too fast/slow)
- Use better quality microphone

---

## Using HTTPS vs HTTP

### The HTTPS Requirement:

Modern browsers require **HTTPS** for microphone access (for security).

**Will Work:**
- `https://yoursite.com/showcase.html` ✅
- `http://localhost/showcase.html` ✅  
- `http://127.0.0.1/showcase.html` ✅

**Won't Work:**
- `http://yoursite.com/showcase.html` ❌ (not localhost)

### Solution for Local Testing:

**Option 1: Use localhost**
```bash
# Python
python3 -m http.server 8000
# Then open: http://localhost:8000/showcase.html
```

**Option 2: Use 127.0.0.1**
```bash
# Same as above, but open: http://127.0.0.1:8000/showcase.html
```

**Option 3: Set up HTTPS locally**
```bash
# Generate self-signed certificate
openssl req -x509 -newkey rsa:4096 -nodes -keyout key.pem -out cert.pem -days 365

# Start HTTPS server (Python)
# (You'll need a script to use the cert)
```

---

## Alternative: Use Text Input

**If microphone still doesn't work:**

You can type your commands instead:

1. Click in the search bar at the bottom
2. Type: `Take me to floor 44`
3. Press **Enter**
4. System will respond normally

**This works exactly the same as voice input!**

---

## Checking Console for Errors

Press **F12** to open developer console.

### Good Console Output:
```
🚀 Initializing Voice to Text System...
✅ Speech recognition initialized
🏙️ Building data loaded successfully
✅ Voice to Text System initialized
```

When you click mic:
```
🎤 Starting speech recognition...
🎤 Speech recognition started
📝 Transcript: take me to floor 44
📝 Processing: take me to floor 44
🔊 Speaking response
```

### Problem Console Output:

**Red error messages:**
```
Speech recognition not supported
→ Use Chrome or Edge

Uncaught TypeError: Cannot read property 'start'
→ ai-chat.js not loaded properly

DOMException: Permission denied
→ Microphone access blocked
```

---

## Browser-Specific Tips

### Chrome (Recommended)
- Most reliable
- Best speech recognition
- Clear permissions: `chrome://settings/content/microphone`

### Edge (Recommended)
- Same engine as Chrome
- Very reliable
- Clear permissions: `edge://settings/content/microphone`

### Firefox (Not Recommended)
- Limited speech recognition support
- May not work at all
- Try Chrome instead

### Safari (OK, but not best)
- Works but less accurate
- Make sure to allow mic in settings
- Might need page refresh after allowing

---

## Final Checklist

Before asking for more help, verify:

- [ ] Using Chrome or Edge browser
- [ ] Clicked "Allow" when asked for mic access
- [ ] Microphone works in other apps (Zoom, etc)
- [ ] No other apps using microphone
- [ ] Using HTTPS or localhost
- [ ] Browser console shows no red errors
- [ ] `ai-chat.js` file is loaded (check Network tab)
- [ ] Tried refreshing the page
- [ ] Tried restarting browser

---

## Still Not Working?

### Last Resort Fixes:

**1. Try Incognito/Private Mode**
- Opens fresh without extensions
- No cached permissions
- Tests if extension is causing issue

**2. Different Computer**
- Tests if it's hardware issue
- Rules out system settings

**3. Use Text Input Instead**
- Type commands in search bar
- Works identically to voice
- Press Enter to send

**4. Check Updated Files**
- Make sure you're using the NEW `ai-chat.js` file I provided
- The new version is simpler and more reliable
- It uses browser speech recognition (more stable)

---

## How to Test Microphone in Browser

**Quick Browser Mic Test:**

1. Go to: `chrome://settings/content/microphone` (Chrome)
2. Or go to: https://www.onlinemictest.com/
3. Click "Test Microphone"
4. See if it detects your voice

If it works there but not in your app:
- Check file paths are correct
- Check console for JavaScript errors
- Verify all files are loaded

---

## Contact Information Needed

If you need more help, provide:

1. **Browser:** Chrome/Edge/Firefox/Safari + version
2. **Operating System:** Windows/Mac/Linux
3. **Console Errors:** Copy red errors from F12 console
4. **What happens:** Describe exactly what you see
5. **Screenshot:** Of the error or issue

This will help diagnose the exact problem!

---

**The new `ai-chat.js` file I provided is much simpler and more reliable. Replace your old one with this new version!**
