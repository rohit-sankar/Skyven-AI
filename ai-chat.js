// Voice to Text + Building Q&A System
class VoiceToTextSystem {
    constructor() {
        this.searchInput = document.getElementById('search-input');
        this.micButton = document.getElementById('mic-button');
        this.stopSpeechButton = document.getElementById('stop-speech-button');
        this.chatMessages = document.getElementById('chat-messages');

        this.isRecording = false;
        this.isSpeaking = false;
        this.recognition = null;
        this.buildingData = null;
        this.curr_floor = null;
        this.micPermissionGranted = false;
        this.retryAttempts = 0;
        this.maxRetries = 3;

        this.micIconSVG = `<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
                    <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
                </svg>`;
        this.stopIconSVG = `<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="6" y="6" width="12" height="12" rx="2"/>
                </svg>`;

        this.initSpeechRecognition();
        this.loadBuildingData();
        this.attachEventListeners();
        this.showWelcomeMessage();
    }

    initSpeechRecognition() {
        // Check for browser speech recognition support
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (!SpeechRecognition) {
            this.addSystemMessage('❌ Speech recognition not supported in this browser. Please use Chrome or Edge.');
            console.error('Speech recognition not supported');
            return;
        }

        this.recognition = new SpeechRecognition();
        this.recognition.continuous = false;
        this.recognition.interimResults = false;
        this.recognition.lang = 'en-US';

        this.recognition.onstart = () => {
            console.log('🎤 Speech recognition started');
            this.isRecording = true;
            this.micButton.classList.add('recording');
            this.micButton.innerHTML = this.stopIconSVG;
            this.searchInput.placeholder = 'Listening... speak now!';
        };

        this.recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            console.log('📝 Transcript:', transcript);
            this.handleTranscription(transcript);
        };

        this.recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            this.stopRecording();
            
            if (event.error === 'not-allowed' || event.error === 'not-allowed-permission') {
                this.micPermissionGranted = false;
                this.addErrorMessage(
                    '🚫 Microphone Access Denied',
                    'Please allow microphone access:',
                    [
                        '1. Click the 🔒 lock icon in the address bar',
                        '2. Find "Microphone" and select "Allow"',
                        '3. Refresh the page and try again'
                    ]
                );
            } else if (event.error === 'audio-capture') {
                this.handleAudioCaptureError();
            } else if (event.error === 'no-speech') {
                this.addSystemMessage('⚠️ No speech detected. Please try again and speak clearly.');
                if (this.retryAttempts < this.maxRetries) {
                    this.showRetryButton();
                }
            } else if (event.error === 'aborted') {
                console.log('Speech recognition aborted by user');
            } else {
                this.addSystemMessage(`⚠️ Error: ${event.error}. Please try again.`);
                if (this.retryAttempts < this.maxRetries) {
                    this.showRetryButton();
                }
            }
        };

        this.recognition.onend = () => {
            console.log('🎤 Speech recognition ended');
            this.stopRecording();
        };

        this.addSystemMessage('✅ Speech recognition ready! Click mic to start speaking.');
        console.log('✅ Speech recognition initialized');
    }

    async loadBuildingData() {
        try {
            const response = await fetch('data.json');
            if (!response.ok) throw new Error('Failed to load building data');
            
            this.buildingData = await response.json();
            console.log('🏙️ Building data loaded successfully');
            this.addSystemMessage('🏙️ Building data ready. Ask about any floor or amenity.');
        } catch (error) {
            console.error('Error loading building data:', error);
            // Fallback to inline data
            this.buildingData = this.getInlineData();
            console.log('🏙️ Using inline building data as fallback');
            this.addSystemMessage('🏙️ Building data loaded (inline fallback).');
        }
    }

    getInlineData() {
        return {
            project: {
                name: 'SKYVEN',
                type: 'Residential High-Rise',
                location: 'India',
                total_floors: 55,
                floor_height_m: 3.2,
            },
            floor_types: {
                simplex: {
                    range: [1, 53],
                    description: 'Single level residential apartments',
                },
                duplex: {
                    floors: [54, 55],
                    description: 'Duplex apartments with internal staircase',
                },
                amenity: {
                    clubhouse: 'Roof',
                },
            },
            floors: {
                simplex_template: {
                    core: {
                        lifts: 6,
                        staircases: 2,
                        corridor_width_m: 2.4,
                    },
                    units: [
                        {
                            unit_type: '3BHK',
                            count: 2,
                            total_area_sqm: 180,
                            rooms: [
                                { name: 'Living Room', size_m: [5.5, 4.2], area_sqm: 23.1 },
                                { name: 'Dining', size_m: [3.6, 3.0], area_sqm: 10.8 },
                                { name: 'Kitchen', size_m: [3.4, 2.8], area_sqm: 9.5 },
                                { name: 'Master Bedroom', size_m: [4.5, 3.6], area_sqm: 16.2 },
                                { name: 'Bedroom 2', size_m: [3.6, 3.3], area_sqm: 11.9 },
                                { name: 'Bedroom 3', size_m: [3.3, 3.0], area_sqm: 9.9 },
                                { name: 'Toilet 1', size_m: [2.4, 1.5], area_sqm: 3.6 },
                                { name: 'Toilet 2', size_m: [2.4, 1.5], area_sqm: 3.6 },
                                { name: 'Balcony', size_m: [3.0, 1.8], area_sqm: 5.4 },
                            ],
                        },
                        {
                            unit_type: '4BHK',
                            count: 2,
                            total_area_sqm: 240,
                            rooms: [
                                { name: 'Living Room', size_m: [6.2, 4.8], area_sqm: 29.8 },
                                { name: 'Dining', size_m: [4.2, 3.6], area_sqm: 15.1 },
                                { name: 'Kitchen', size_m: [3.8, 3.0], area_sqm: 11.4 },
                                { name: 'Master Bedroom', size_m: [4.8, 4.0], area_sqm: 19.2 },
                                { name: 'Bedroom 2', size_m: [3.9, 3.6], area_sqm: 14.0 },
                                { name: 'Bedroom 3', size_m: [3.6, 3.3], area_sqm: 11.9 },
                                { name: 'Bedroom 4', size_m: [3.6, 3.0], area_sqm: 10.8 },
                                { name: 'Balcony', size_m: [3.6, 1.8], area_sqm: 6.5 },
                            ],
                        },
                    ],
                },
                duplex: {
                    floors: [54, 55],
                    units: [
                        {
                            unit_id: 'D1',
                            total_area_sqm: 420,
                            levels: {
                                lower: {
                                    floor: 54,
                                    rooms: [
                                        { name: 'Double Height Living', size_m: [6.8, 5.4] },
                                        { name: 'Kitchen', size_m: [4.2, 3.6] },
                                        { name: 'Dining', size_m: [4.5, 3.6] },
                                    ],
                                },
                                upper: {
                                    floor: 55,
                                    rooms: [
                                        { name: 'Master Bedroom', size_m: [5.0, 4.2] },
                                        { name: 'Bedroom 2', size_m: [4.0, 3.6] },
                                        { name: 'Private Terrace', size_m: [6.0, 4.0] },
                                    ],
                                },
                            },
                        },
                    ],
                },
            },
            amenities: {
                roof_clubhouse: {
                    spaces: [
                        { name: 'Gym', area_sqm: 220 },
                        { name: 'Indoor Games', area_sqm: 180 },
                        { name: 'Lounge', area_sqm: 150 },
                        { name: 'Multipurpose Hall', area_sqm: 300 },
                        { name: 'Open Terrace', area_sqm: 400 },
                    ],
                },
            },
        };
    }

    showWelcomeMessage() {
        this.addSystemMessage('Welcome to SKYVEN! Click the microphone and ask about any floor or amenity. Example: "Take me to floor 44" or "Tell me about the gym".');
    }

    addSystemMessage(text) {
        if (!this.chatMessages) return;

        const messageDiv = document.createElement('div');
        messageDiv.className = 'chat-message system';

        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        contentDiv.textContent = text;

        messageDiv.appendChild(contentDiv);
        this.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
    }

    addErrorMessage(title, description, steps) {
        if (!this.chatMessages) return;

        const messageDiv = document.createElement('div');
        messageDiv.className = 'chat-message system error-message';

        const titleDiv = document.createElement('div');
        titleDiv.className = 'error-title';
        titleDiv.textContent = title;

        const descDiv = document.createElement('div');
        descDiv.className = 'error-description';
        descDiv.textContent = description;

        const stepsList = document.createElement('ul');
        stepsList.className = 'error-steps';
        steps.forEach(step => {
            const li = document.createElement('li');
            li.textContent = step;
            stepsList.appendChild(li);
        });

        messageDiv.appendChild(titleDiv);
        messageDiv.appendChild(descDiv);
        messageDiv.appendChild(stepsList);
        this.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
    }

    addUserMessage(text) {
        if (!this.chatMessages) return;

        const messageDiv = document.createElement('div');
        messageDiv.className = 'chat-message user';

        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        contentDiv.textContent = text;

        const timeDiv = document.createElement('div');
        timeDiv.className = 'message-timestamp';
        timeDiv.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        messageDiv.appendChild(contentDiv);
        messageDiv.appendChild(timeDiv);
        this.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
    }

    addAIMessage(text) {
        if (!this.chatMessages) return;

        const messageDiv = document.createElement('div');
        messageDiv.className = 'chat-message ai';

        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        contentDiv.textContent = text;

        const timeDiv = document.createElement('div');
        timeDiv.className = 'message-timestamp';
        timeDiv.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        messageDiv.appendChild(contentDiv);
        messageDiv.appendChild(timeDiv);
        this.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
    }

    showTypingIndicator() {
        if (!this.chatMessages) return;

        const typingDiv = document.createElement('div');
        typingDiv.className = 'chat-message ai typing-message';
        typingDiv.id = 'typing-indicator';

        const indicator = document.createElement('div');
        indicator.className = 'typing-indicator';
        
        for (let i = 0; i < 3; i++) {
            const dot = document.createElement('div');
            dot.className = 'typing-dot';
            indicator.appendChild(dot);
        }

        typingDiv.appendChild(indicator);
        this.chatMessages.appendChild(typingDiv);
        this.scrollToBottom();
    }

    removeTypingIndicator() {
        const typingIndicator = document.getElementById('typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    scrollToBottom() {
        if (this.chatMessages) {
            this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
        }
    }

    handleAudioCaptureError() {
        this.micPermissionGranted = false;
        this.addErrorMessage(
            '🎤 Microphone Not Available',
            'Cannot access your microphone. Please check:',
            [
                '1. Is your microphone plugged in and working?',
                '2. Close other apps using the microphone (Zoom, Teams, etc.)',
                '3. Click the 🔒 lock icon and allow microphone access',
                '4. Try a different browser (Chrome or Edge recommended)',
                '5. Restart your browser and try again'
            ]
        );
        this.addSystemMessage('💡 TIP: You can also type your questions in the text box and press Enter!');
        this.showRetryButton();
        this.showDiagnosticsButton();
    }

    showDiagnosticsButton() {
        const existingButton = document.getElementById('diagnostics-button');
        if (existingButton) return;

        const buttonDiv = document.createElement('div');
        buttonDiv.className = 'chat-message system';
        buttonDiv.id = 'diagnostics-container';

        const button = document.createElement('button');
        button.id = 'diagnostics-button';
        button.className = 'retry-button';
        button.textContent = '🔍 Run Microphone Diagnostics';
        button.onclick = () => {
            this.runMicrophoneDiagnostics();
        };

        buttonDiv.appendChild(button);
        this.chatMessages.appendChild(buttonDiv);
        this.scrollToBottom();
    }

    async runMicrophoneDiagnostics() {
        this.addSystemMessage('🔍 Running microphone diagnostics...');
        
        const results = [];

        // Check 1: Browser Support
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            results.push('✅ Speech Recognition API is supported');
        } else {
            results.push('❌ Speech Recognition API not supported in this browser');
        }

        // Check 2: MediaDevices API
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            results.push('✅ MediaDevices API is available');
        } else {
            results.push('❌ MediaDevices API not available');
        }

        // Check 3: HTTPS/Localhost
        const isSecure = window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        if (isSecure) {
            results.push('✅ Page is served securely (HTTPS/localhost)');
        } else {
            results.push('⚠️ Page is not HTTPS (may cause permission issues)');
        }

        // Check 4: Try to enumerate devices
        try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            const audioInputs = devices.filter(device => device.kind === 'audioinput');
            if (audioInputs.length > 0) {
                results.push(`✅ Found ${audioInputs.length} audio input device(s)`);
            } else {
                results.push('❌ No audio input devices found');
            }
        } catch (error) {
            results.push('⚠️ Could not enumerate devices: ' + error.message);
        }

        // Check 5: Try to get microphone stream
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            results.push('✅ Successfully accessed microphone!');
            stream.getTracks().forEach(track => track.stop());
            this.micPermissionGranted = true;
            results.push('🎉 Your microphone is working! Try clicking the mic button again.');
        } catch (error) {
            if (error.name === 'NotAllowedError') {
                results.push('❌ Microphone permission denied by user');
                results.push('👉 Click the 🔒 lock icon and allow microphone');
            } else if (error.name === 'NotFoundError') {
                results.push('❌ No microphone device found');
                results.push('👉 Please plug in a microphone');
            } else if (error.name === 'NotReadableError') {
                results.push('❌ Microphone is in use by another application');
                results.push('👉 Close other apps (Zoom, Teams, Discord, etc.)');
            } else {
                results.push('❌ Error accessing microphone: ' + error.name);
            }
        }

        // Display all results
        const reportDiv = document.createElement('div');
        reportDiv.className = 'chat-message system diagnostics-report';

        const titleDiv = document.createElement('div');
        titleDiv.className = 'diagnostics-title';
        titleDiv.textContent = '🔍 Diagnostics Report';

        const resultsList = document.createElement('ul');
        resultsList.className = 'diagnostics-results';
        results.forEach(result => {
            const li = document.createElement('li');
            li.textContent = result;
            resultsList.appendChild(li);
        });

        reportDiv.appendChild(titleDiv);
        reportDiv.appendChild(resultsList);
        this.chatMessages.appendChild(reportDiv);
        this.scrollToBottom();

        // Remove diagnostics button
        document.getElementById('diagnostics-container')?.remove();
    }

    showRetryButton() {
        const existingButton = document.getElementById('retry-mic-button');
        if (existingButton) return;

        const buttonDiv = document.createElement('div');
        buttonDiv.className = 'chat-message system';
        buttonDiv.id = 'retry-mic-container';

        const button = document.createElement('button');
        button.id = 'retry-mic-button';
        button.className = 'retry-button';
        button.textContent = '🔄 Try Microphone Again';
        button.onclick = () => {
            this.retryAttempts++;
            document.getElementById('retry-mic-container')?.remove();
            this.checkMicrophonePermission();
        };

        buttonDiv.appendChild(button);
        this.chatMessages.appendChild(buttonDiv);
        this.scrollToBottom();
    }

    async checkMicrophonePermission() {
        try {
            // Check if browser supports permissions API
            if (navigator.permissions && navigator.permissions.query) {
                const result = await navigator.permissions.query({ name: 'microphone' });
                
                if (result.state === 'granted') {
                    this.micPermissionGranted = true;
                    this.addSystemMessage('✅ Microphone access granted! Click mic to start.');
                    this.retryAttempts = 0;
                    return true;
                } else if (result.state === 'prompt') {
                    this.addSystemMessage('🎤 Click mic to allow microphone access...');
                    return true;
                } else if (result.state === 'denied') {
                    this.addErrorMessage(
                        '🚫 Microphone Access Blocked',
                        'Microphone is blocked in browser settings.',
                        [
                            '1. Click the 🔒 lock icon in the address bar',
                            '2. Find "Microphone" and change to "Allow"',
                            '3. Refresh the page'
                        ]
                    );
                    return false;
                }
            } else {
                // Fallback: Try to access microphone directly
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                stream.getTracks().forEach(track => track.stop());
                this.micPermissionGranted = true;
                this.addSystemMessage('✅ Microphone ready! Click mic to start speaking.');
                this.retryAttempts = 0;
                return true;
            }
        } catch (error) {
            console.error('Permission check error:', error);
            if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
                this.addErrorMessage(
                    '🚫 Microphone Access Denied',
                    'Please grant microphone permission.',
                    [
                        '1. Click the 🔒 lock icon in the address bar',
                        '2. Allow microphone access',
                        '3. Click the retry button below'
                    ]
                );
                this.showRetryButton();
            } else if (error.name === 'NotFoundError') {
                this.addSystemMessage('❌ No microphone found. Please connect a microphone.');
            } else {
                this.addSystemMessage('⚠️ Could not check microphone. Click mic to try.');
            }
            return false;
        }
    }

    attachEventListeners() {
        if (this.micButton) {
            this.micButton.addEventListener('click', () => {
                if (!this.recognition) {
                    this.addSystemMessage('❌ Speech recognition not available. Please use Chrome or Edge.');
                    return;
                }

                if (this.isRecording) {
                    this.stopRecording();
                } else {
                    this.startRecording();
                }
            });
        }

        if (this.stopSpeechButton) {
            this.stopSpeechButton.addEventListener('click', () => {
                this.stopSpeech();
            });
        }

        if (this.searchInput) {
            // Enter key to send message
            this.searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && this.searchInput.value.trim()) {
                    e.preventDefault();
                    const message = this.searchInput.value.trim();
                    this.searchInput.value = '';
                    this.handleTranscription(message);
                }
            });

            // Show placeholder updates
            this.searchInput.addEventListener('focus', () => {
                if (!this.isRecording) {
                    this.searchInput.placeholder = 'Type your question and press Enter...';
                }
            });

            this.searchInput.addEventListener('blur', () => {
                if (!this.isRecording) {
                    this.searchInput.placeholder = 'Click mic to speak or type here...';
                }
            });
        }
    }

    async startRecording() {
        if (!this.recognition) {
            this.addSystemMessage('❌ Speech recognition not initialized');
            return;
        }

        // Try to force microphone permission request
        try {
            // Request microphone access directly to trigger browser permission prompt
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            console.log('✅ Microphone access granted');
            this.micPermissionGranted = true;
            
            // Stop the stream immediately as we only needed it for permission
            stream.getTracks().forEach(track => track.stop());
            
            // Now start speech recognition
            this.recognition.start();
            console.log('🎤 Starting speech recognition...');
            this.retryAttempts = 0; // Reset retry counter on successful start
            
        } catch (error) {
            console.error('Error accessing microphone:', error);
            this.micPermissionGranted = false;
            
            if (error.name === 'NotAllowedError') {
                this.addErrorMessage(
                    '🚫 Microphone Permission Denied',
                    'You need to allow microphone access to use voice input.',
                    [
                        '1. Click the 🔒 lock icon in the address bar',
                        '2. Find "Microphone" and select "Allow"',
                        '3. Click the retry button below',
                        '4. Or simply type your questions in the text box!'
                    ]
                );
                this.showRetryButton();
            } else if (error.name === 'NotFoundError') {
                this.addSystemMessage('❌ No microphone found. Please connect a microphone or use text input.');
            } else if (error.name === 'NotReadableError') {
                this.addErrorMessage(
                    '⚠️ Microphone In Use',
                    'Another application is using your microphone.',
                    [
                        '1. Close apps like Zoom, Teams, Discord, OBS',
                        '2. Close other browser tabs using microphone',
                        '3. Try clicking the retry button',
                        '4. Or type your questions instead!'
                    ]
                );
                this.showRetryButton();
                this.showDiagnosticsButton();
            } else {
                this.addSystemMessage('❌ Could not start microphone. Try typing your question instead!');
                this.showRetryButton();
            }
        }
    }

    stopRecording() {
        if (this.recognition) {
            try {
                this.recognition.stop();
            } catch (e) {
                console.log('Recognition already stopped');
            }
        }

        this.isRecording = false;
        this.micButton.classList.remove('recording');
        this.micButton.innerHTML = this.micIconSVG;
        this.searchInput.placeholder = 'Click mic to speak or type here...';
    }

    extractFloorNumber(text) {
        const msg = text.toLowerCase();
        
        // Handle ordinal numbers (22nd, 30th, 1st, 2nd, 3rd)
        const ordinalMatch = msg.match(/(\d+)(?:st|nd|rd|th)/i);
        if (ordinalMatch) {
            return parseInt(ordinalMatch[1], 10);
        }
        
        // Handle "floor X" or "X floor"
        const floorMatch = msg.match(/floor\s*(\d+)|(\d+)\s*floor/i);
        if (floorMatch) {
            return parseInt(floorMatch[1] || floorMatch[2], 10);
        }
        
        // Handle word numbers (first, second, third, etc.)
        const wordNumbers = {
            'first': 1, 'second': 2, 'third': 3, 'fourth': 4, 'fifth': 5,
            'sixth': 6, 'seventh': 7, 'eighth': 8, 'ninth': 9, 'tenth': 10,
            'eleventh': 11, 'twelfth': 12, 'thirteenth': 13, 'fourteenth': 14, 'fifteenth': 15,
            'twentieth': 20, 'twenty fifth': 25, 'thirtieth': 30, 'fortieth': 40, 'fiftieth': 50
        };
        
        for (const [word, num] of Object.entries(wordNumbers)) {
            if (msg.includes(word)) {
                return num;
            }
        }
        
        // Handle compound numbers like "thirty second" = 32
        const tensMatch = msg.match(/(twenty|thirty|forty|fifty)[- ]?(\w+)?/);
        if (tensMatch) {
            const tens = {'twenty': 20, 'thirty': 30, 'forty': 40, 'fifty': 50};
            const ones = {'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8, 'nine': 9};
            let num = tens[tensMatch[1]];
            if (tensMatch[2] && ones[tensMatch[2]]) {
                num += ones[tensMatch[2]];
            }
            return num;
        }
        
        // Fallback: any number in the text
        const anyNumber = msg.match(/\d+/);
        if (anyNumber) {
            return parseInt(anyNumber[0], 10);
        }
        
        return null;
    }

    async handleTranscription(transcript) {
        console.log('📝 Processing:', transcript);
        
        // Show user's message
        this.addUserMessage(transcript);
        this.searchInput.value = '';

        // Show typing indicator
        this.showTypingIndicator();

        // Small delay for natural feel
        await new Promise(resolve => setTimeout(resolve, 500));

        // Get AI response
        const response = this.getAIResponse(transcript);
        
        // Remove typing indicator and show response
        this.removeTypingIndicator();
        this.addAIMessage(response);

        // Speak the response
        this.speakAnswer(response);
    }

    getAIResponse(userMessage) {
        const msg = userMessage.toLowerCase().trim();
        
        // Entrance/Lobby/Reception queries - NEW FEATURE
        if (msg.match(/entrance|entry|lobby|reception|main door|front door|gate|entry point|ground level|start/i) && 
            msg.match(/take me|go to|show me|navigate|visit|bring me/i)) {
            this.curr_floor = null; // Reset floor as we're at entrance
            return this.describeEntrance(this.buildingData);
        }
        
        // Navigation patterns - MORE FLEXIBLE
        if (msg.match(/take me|go to|show me|navigate|visit|see|explore|check out/i) && 
            (msg.match(/floor|level|story|storey/i) || msg.match(/\d+/))) {
            const floorNum = this.extractFloorNumber(msg);
            if (floorNum !== null) {
                if (floorNum < 1 || floorNum > this.buildingData.project.total_floors) {
                    return `Sorry, floor ${floorNum} doesn't exist. ${this.buildingData.project.name} has floors 1 to ${this.buildingData.project.total_floors}. Try a floor within this range.`;
                }
                this.curr_floor = floorNum;
                return this.describeFloor(floorNum, this.buildingData);
            }
        }

        // Direct floor number mention
        if (msg.match(/^(floor|level)\s*\d+/i) || msg.match(/^\d+(st|nd|rd|th)\s*(floor|level)?/i)) {
            const floorNum = this.extractFloorNumber(msg);
            if (floorNum !== null) {
                if (floorNum < 1 || floorNum > this.buildingData.project.total_floors) {
                    return `Floor ${floorNum} is out of range. ${this.buildingData.project.name} has ${this.buildingData.project.total_floors} floors (1-${this.buildingData.project.total_floors}).`;
                }
                this.curr_floor = floorNum;
                return this.describeFloor(floorNum, this.buildingData);
            }
        }

        // Current floor query
        if (msg.match(/where am i|current floor|what floor|which floor|my location|my floor/i)) {
            if (this.curr_floor !== null) {
                return `You are currently on floor ${this.curr_floor}. ${this.describeFloor(this.curr_floor, this.buildingData)}`;
            }
            return "You haven't navigated to any floor yet. Try saying 'take me to floor 25' or 'go to 22nd floor'.";
        }

        // Room-specific queries - MORE COMPREHENSIVE
        const roomPatterns = [
            'bedroom', 'bed room', 'master bedroom', 'bedroom 2', 'bedroom 3', 'bedroom 4',
            'kitchen', 'living room', 'living', 'lounge', 'dining', 'dining room', 'dining area',
            'bathroom', 'toilet', 'washroom', 'bath', 'balcony', 'terrace', 'patio'
        ];
        
        for (const room of roomPatterns) {
            if (msg.includes(room)) {
                if (this.curr_floor !== null) {
                    return this.describeRoom(room, this.curr_floor, this.buildingData);
                }
                return `I can tell you about the ${room}, but please first navigate to a specific floor by saying 'take me to floor 10' or similar.`;
            }
        }

        // Amenity queries - EXPANDED with differentiation between roof and ground floor clubhouse
        if (msg.match(/amenities|facilities|clubhouse|club house|gym|gymnasium|fitness|games|game room|lounge|terrace|roof|rooftop|swimming|pool|multipurpose|hall|ground floor|library|spa|kids|play area|cafeteria|banquet|garden|yoga|meditation|barbecue|bbq/i)) {
            // Check for roof clubhouse specifically
            if (msg.match(/roof|rooftop|top|sky/i) && msg.match(/clubhouse|club house|amenities|facilities/i)) {
                return this.describeRoofClubhouse(this.buildingData);
            }
            
            // Check for ground floor clubhouse specifically
            if (msg.match(/ground|ground floor|below|entrance|lobby/i) && msg.match(/clubhouse|club house|amenities|facilities/i)) {
                return this.describeGroundClubhouse(this.buildingData);
            }
            
            // Check for general clubhouse query - provide both
            if (msg.match(/clubhouse|club house/i) && !msg.match(/roof|rooftop|ground|floor/i)) {
                return this.describeBothClubhouses(this.buildingData);
            }
            
            // Check for specific amenity with location
            if (msg.includes('gym') || msg.includes('fitness')) {
                return this.describeSpecificAmenity('gym', this.buildingData, msg);
            }
            if (msg.includes('game') || msg.includes('indoor game')) {
                return this.describeSpecificAmenity('games', this.buildingData, msg);
            }
            if (msg.includes('lounge')) {
                return this.describeSpecificAmenity('lounge', this.buildingData, msg);
            }
            if (msg.includes('hall') || msg.includes('multipurpose') || msg.includes('banquet')) {
                return this.describeSpecificAmenity('hall', this.buildingData, msg);
            }
            if (msg.includes('terrace')) {
                return this.describeSpecificAmenity('terrace', this.buildingData, msg);
            }
            if (msg.includes('pool') || msg.includes('swimming')) {
                return this.describeSpecificAmenity('pool', this.buildingData, msg);
            }
            if (msg.includes('spa') || msg.includes('wellness')) {
                return this.describeSpecificAmenity('spa', this.buildingData, msg);
            }
            if (msg.includes('kids') || msg.includes('play area') || msg.includes('children')) {
                return this.describeSpecificAmenity('kids', this.buildingData, msg);
            }
            if (msg.includes('library') || msg.includes('reading')) {
                return this.describeSpecificAmenity('library', this.buildingData, msg);
            }
            if (msg.includes('cafeteria') || msg.includes('cafe') || msg.includes('coffee')) {
                return this.describeSpecificAmenity('cafeteria', this.buildingData, msg);
            }
            if (msg.includes('garden') || msg.includes('landscape')) {
                return this.describeSpecificAmenity('garden', this.buildingData, msg);
            }
            if (msg.includes('yoga') || msg.includes('meditation')) {
                return this.describeSpecificAmenity('yoga', this.buildingData, msg);
            }
            if (msg.includes('barbecue') || msg.includes('bbq') || msg.includes('barbeque')) {
                return this.describeSpecificAmenity('barbecue', this.buildingData, msg);
            }
            
            // General amenities query
            return this.describeAllAmenities(this.buildingData);
        }

        // Unit type queries
        if (msg.match(/bhk|bedroom apartment|apartment type|unit type|flat type/i)) {
            return this.describeUnitTypes(this.buildingData);
        }

        // Duplex queries
        if (msg.match(/duplex|penthouse|top floor|luxury|premium apartment/i)) {
            return this.describeDuplexUnits(this.buildingData);
        }

        // Floor height/specifications
        if (msg.match(/floor height|ceiling height|how tall|height of floor/i)) {
            return `Each floor in ${this.buildingData.project.name} has a height of ${this.buildingData.project.floor_height_m} meters, providing spacious interiors with high ceilings.`;
        }

        // Total floors
        if (msg.match(/how many floors|total floors|number of floors|how many levels|total levels/i)) {
            return `${this.buildingData.project.name} is a magnificent ${this.buildingData.project.total_floors}-floor tower. Floors 1 to ${this.buildingData.floor_types.simplex.range[1]} have simplex apartments, while floors ${this.buildingData.floor_types.duplex.floors.join(' and ')} feature exclusive duplex residences.`;
        }

        // Building location
        if (msg.match(/where is|location|address|situated|located/i) && msg.match(/building|skyven|project/i)) {
            return `${this.buildingData.project.name} is located in ${this.buildingData.project.location}. It's a ${this.buildingData.project.type} with ${this.buildingData.project.total_floors} floors.`;
        }

        // Project overview
        if (msg.match(/overview|summary|about|tell me about|what is|describe|details/i) && msg.match(/building|project|skyven|property|tower/i)) {
            return this.describeProjectSummary(this.buildingData);
        }

        // Greeting
        if (msg.match(/^(hi|hello|hey|greetings|good morning|good afternoon|good evening)/i)) {
            return `Hello! Welcome to ${this.buildingData.project.name}. I'm your virtual assistant. I can help you explore floors, check amenities, or learn about apartment types. Try asking: 'Take me to floor 25' or 'Tell me about the gym'.`;
        }

        // Help query
        if (msg.match(/help|what can you do|how to use|commands|options|guide/i)) {
            return `I can help you with: 🏢 Navigate floors ("go to 22nd floor"), 🏠 Explore rooms ("show me the bedroom"), 🏋️ Learn about amenities ("tell me about the gym"), 📊 Get building info ("how many floors"), 🏘️ Check apartment types ("what BHK options"). What would you like to know?`;
        }

        // Default response with suggestions
        return `I'm not sure I understood that. I can help you: Navigate to specific floors ("take me to floor 15"), Learn about amenities ("what amenities are available"), Explore rooms on a floor, or Get building information. What would you like to know?`;
    }

    describeRoom(roomQuery, currentFloor, data) {
        if (currentFloor === null) {
            return "Please navigate to a floor first.";
        }

        // Handle simplex floors
        if (currentFloor >= data.floor_types.simplex.range[0] && 
            currentFloor <= data.floor_types.simplex.range[1]) {
            return this.describeRoomInSimplex(roomQuery, currentFloor, data);
        }

        // Handle duplex floors
        if (data.floor_types.duplex.floors.includes(currentFloor)) {
            return this.describeRoomInDuplex(roomQuery, currentFloor, data);
        }

        return "Please navigate to a specific floor first.";
    }

    describeRoomInSimplex(roomQuery, floor, data) {
        const tmpl = data.floors.simplex_template;
        let allRooms = [];
        
        tmpl.units.forEach(unit => {
            unit.rooms.forEach(room => {
                const roomName = room.name.toLowerCase();
                const query = roomQuery.toLowerCase();
                if (roomName.includes(query) || 
                    (query.includes('living') && roomName.includes('living')) ||
                    (query.includes('bed') && roomName.includes('bedroom')) ||
                    (query.includes('bath') && (roomName.includes('toilet') || roomName.includes('bathroom')))) {
                    allRooms.push({
                        ...room,
                        unitType: unit.unit_type
                    });
                }
            });
        });

        if (allRooms.length === 0) {
            const allAvailableRooms = new Set();
            tmpl.units.forEach(u => u.rooms.forEach(r => allAvailableRooms.add(r.name)));
            const roomList = Array.from(allAvailableRooms).join(', ');
            return `I couldn't find a room matching "${roomQuery}" on floor ${floor}. Available rooms in the apartments here include: ${roomList}. Try asking about one of these specific rooms.`;
        }

        if (allRooms.length === 1) {
            const room = allRooms[0];
            const sqft = (room.area_sqm * 10.764).toFixed(0);
            return `The ${room.name} in the ${room.unitType} apartment on floor ${floor} measures ${room.size_m[0]} meters by ${room.size_m[1]} meters (${room.area_sqm} square meters or approximately ${sqft} square feet). This is a well-proportioned space designed for comfort and functionality.`;
        }

        const descriptions = allRooms.map((room, idx) => {
            const sqft = (room.area_sqm * 10.764).toFixed(0);
            return `${room.unitType}: ${room.size_m[0]} meters by ${room.size_m[1]} meters (${room.area_sqm} square meters / approximately ${sqft} square feet)`;
        }).join('; ');
        
        return `On floor ${floor}, there are ${allRooms.length} different ${roomQuery} configurations across the apartment types: ${descriptions}. Each is designed with modern living standards in mind.`;
    }

    describeRoomInDuplex(roomQuery, floor, data) {
        const unit = data.floors.duplex.units[0];
        const duplexFloors = data.floors.duplex.floors;
        
        let rooms = [];
        
        if (floor === duplexFloors[0]) {
            rooms = unit.levels.lower.rooms;
        } else {
            rooms = unit.levels.upper.rooms;
        }

        const matchedRoom = rooms.find(r => r.name.toLowerCase().includes(roomQuery));
        
        if (matchedRoom) {
            return `The ${matchedRoom.name} on floor ${floor} of the duplex is ${matchedRoom.size_m[0]} meters by ${matchedRoom.size_m[1]} meters.`;
        }

        const availableRooms = rooms.map(r => r.name).join(', ');
        return `I couldn't find a ${roomQuery} on floor ${floor}. Available rooms here: ${availableRooms}.`;
    }

    describeFloor(floor, data) {
        const { simplex, duplex } = data.floor_types;

        if (floor < 1) {
            return `Floor ${floor} doesn't exist. The building starts from ground floor (Floor 1). Please try a floor between 1 and ${data.project.total_floors}.`;
        }

        if (floor > data.project.total_floors) {
            return `Floor ${floor} is above the building height. ${data.project.name} has ${data.project.total_floors} floors in total (1 to ${data.project.total_floors}). Try a lower floor number.`;
        }

        if (floor >= simplex.range[0] && floor <= simplex.range[1]) {
            return this.describeSimplexFloor(floor, data);
        }

        if (duplex.floors.includes(floor)) {
            return this.describeDuplexFloor(floor, data);
        }

        return `Floor ${floor} information is not available in my database. ${data.project.name} has residential floors from ${simplex.range[0]} to ${duplex.floors[duplex.floors.length - 1]}. Try one of these floors for detailed information.`;
    }

    describeEntrance(data) {
        const simplexFloors = data.floor_types.simplex.range[1] - data.floor_types.simplex.range[0] + 1;
        const duplexFloors = data.floor_types.duplex.floors.length;
        const roofAmenities = data.amenities.roof_clubhouse.spaces.length;
        const groundAmenities = data.amenities.ground_floor_clubhouse.spaces.length;
        
        return `🏢 Welcome to ${data.project.name}! You are standing at the grand entrance of this prestigious ${data.project.type} located in ${data.project.location}. ${data.project.name} is an architectural masterpiece featuring ${data.project.total_floors} floors of luxury living. The building offers ${simplexFloors} floors of spacious simplex apartments in 3BHK and 4BHK configurations, plus ${duplexFloors} exclusive duplex penthouses at the top. We have TWO magnificent clubhouses: a ground floor clubhouse with ${groundAmenities} premium amenities including swimming pool, spa, and banquet hall, plus a rooftop clubhouse with ${roofAmenities} luxury facilities offering panoramic city views. Each floor is ${data.project.floor_height_m} meters high, ensuring spacious and airy interiors. Would you like to explore a specific floor or learn about our clubhouses?`;
    }

    describeSimplexFloor(floor, data) {
        const tmpl = data.floors.simplex_template;
        const units = tmpl.units;
        const totalUnits = units.reduce((sum, u) => sum + u.count, 0);
        const unitDetails = units.map((u) => {
            const bedrooms = parseInt(u.unit_type.replace('BHK', ''));
            const bathrooms = u.rooms.filter(r => r.name.toLowerCase().includes('toilet') || r.name.toLowerCase().includes('bathroom')).length;
            return `${u.count} × ${u.unit_type} (${u.total_area_sqm} square meters each with ${bedrooms} bedrooms, ${bathrooms} bathrooms)`;
        }).join(' and ');

        const coreInfo = `The floor has ${tmpl.core.lifts} elevators and ${tmpl.core.staircases} staircases for convenient access.`;
        
        return `Welcome to Floor ${floor} of ${data.project.name}! 🏠 This floor features ${totalUnits} premium residences: ${unitDetails}. ${coreInfo} Each apartment includes spacious living areas, modern kitchen, dining space, private balcony, and ample storage. ${floor <= 10 ? 'Lower floors offer quick access and convenience.' : floor <= 30 ? 'Mid-level floors provide a perfect balance of accessibility and views.' : 'Upper floors offer spectacular panoramic views of the city.'}`;
    }

    describeDuplexFloor(floor, data) {
        const unit = data.floors.duplex.units[0];
        const duplexFloors = data.floors.duplex.floors;
        const totalSqft = (unit.total_area_sqm * 10.764).toFixed(0);
        
        let levelInfo;
        if (floor === duplexFloors[0]) {
            const rooms = unit.levels.lower.rooms.map(r => r.name).join(', ');
            levelInfo = `You are on the **lower level** of this magnificent duplex. This floor features: ${rooms}. The double-height living area creates an impressive grand entrance and luxurious atmosphere.`;
        } else {
            const rooms = unit.levels.upper.rooms.map(r => r.name).join(', ');
            levelInfo = `You are on the **upper level** of this exclusive duplex. This private floor includes: ${rooms}. The private terrace offers breathtaking views and outdoor living space.`;
        }

        return `🏰 Welcome to Floor ${floor}, part of ${data.project.name}'s most prestigious residence! This is one of the exclusive duplex penthouses spanning ${unit.total_area_sqm} square meters (approximately ${totalSqft} square feet) across floors ${duplexFloors[0]} and ${duplexFloors[1]}. ${levelInfo} These ultra-luxury homes represent the pinnacle of refined living.`;
    }

    describeSpecificAmenity(amenityType, data, msg = '') {
        const isRoof = msg.match(/roof|rooftop|top|sky/i);
        const isGround = msg.match(/ground|ground floor|below|entrance|lobby/i);
        
        const roofSpaces = data.amenities.roof_clubhouse.spaces;
        const groundSpaces = data.amenities.ground_floor_clubhouse.spaces;
        
        if (amenityType === 'gym') {
            const gym = roofSpaces.find(s => s.name.toLowerCase().includes('gym'));
            if (gym) {
                return `🏋️ The ${gym.name} is a state-of-the-art ${gym.area_sqm} square meters facility located on the rooftop clubhouse. It features modern equipment for cardio, strength training, and functional fitness. Enjoy working out with panoramic city views. Perfect for maintaining your health and wellness routine.`;
            }
        }
        
        if (amenityType === 'games') {
            const games = roofSpaces.find(s => s.name.toLowerCase().includes('game'));
            if (games) {
                return `🎮 The ${games.name} spans ${games.area_sqm} square meters on the rooftop clubhouse. It's equipped for various indoor sports and recreational activities including table tennis, carrom, chess, and more. Great for family fun and relaxation with stunning views.`;
            }
        }
        
        if (amenityType === 'lounge') {
            // Check both locations
            if (isRoof || !isGround) {
                const skyLounge = roofSpaces.find(s => s.name.toLowerCase().includes('lounge'));
                if (skyLounge) {
                    return `☁️ The ${skyLounge.name} is a ${skyLounge.area_sqm} square meters elegant space on the rooftop clubhouse. It's perfect for socializing, hosting guests, or simply unwinding after a long day with stunning panoramic city views.`;
                }
            }
            if (isGround || !isRoof) {
                const residentsLounge = groundSpaces.find(s => s.name.toLowerCase().includes('lounge'));
                if (residentsLounge) {
                    return `🛋️ The ${residentsLounge.name} is a ${residentsLounge.area_sqm} square meters comfortable space on the ground floor clubhouse. Perfect for casual meetings, reading, or socializing with neighbors in a cozy atmosphere.`;
                }
            }
        }
        
        if (amenityType === 'hall') {
            if (isRoof || !isGround) {
                const hall = roofSpaces.find(s => s.name.toLowerCase().includes('hall'));
                if (hall) {
                    return `🎪 The ${hall.name} is a spacious ${hall.area_sqm} square meters venue on the rooftop clubhouse. It's ideal for events, celebrations, meetings, yoga sessions, or community gatherings with breathtaking views. A versatile space for residents.`;
                }
            }
            if (isGround || !isRoof) {
                const banquet = groundSpaces.find(s => s.name.toLowerCase().includes('banquet') || s.name.toLowerCase().includes('hall'));
                if (banquet) {
                    return `🎉 The ${banquet.name} is a grand ${banquet.area_sqm} square meters venue on the ground floor clubhouse. Perfect for hosting large celebrations, weddings, parties, and community events with elegant interiors and professional service.`;
                }
            }
        }
        
        if (amenityType === 'terrace') {
            const terrace = roofSpaces.find(s => s.name.toLowerCase().includes('terrace'));
            if (terrace) {
                return `🌅 The ${terrace.name} is an expansive ${terrace.area_sqm} square meters outdoor space on the rooftop clubhouse. Enjoy panoramic views, fresh air, and open sky. Perfect for evening strolls, morning yoga, or outdoor gatherings with stunning city vistas.`;
            }
        }
        
        if (amenityType === 'pool') {
            const pool = groundSpaces.find(s => s.name.toLowerCase().includes('pool') || s.name.toLowerCase().includes('swimming'));
            if (pool) {
                return `🏊 The ${pool.name} is a luxurious ${pool.area_sqm} square meters facility on the ground floor clubhouse. Temperature-controlled year-round, it features lap lanes, a shallow section for kids, and modern filtration systems. Perfect for fitness, recreation, or family fun.`;
            }
        }
        
        if (amenityType === 'spa') {
            const spa = groundSpaces.find(s => s.name.toLowerCase().includes('spa') || s.name.toLowerCase().includes('wellness'));
            if (spa) {
                return `💆 The ${spa.name} is a premium ${spa.area_sqm} square meters facility on the ground floor clubhouse. Offering massage therapy, steam rooms, sauna, and relaxation areas. Rejuvenate your body and mind in this tranquil wellness sanctuary.`;
            }
        }
        
        if (amenityType === 'kids') {
            const kids = groundSpaces.find(s => s.name.toLowerCase().includes('kids') || s.name.toLowerCase().includes('play'));
            if (kids) {
                return `🧸 The ${kids.name} is a safe and fun ${kids.area_sqm} square meters space on the ground floor clubhouse. Equipped with age-appropriate toys, games, and play equipment. A perfect space for children to play and socialize under supervision.`;
            }
        }
        
        if (amenityType === 'library') {
            const library = groundSpaces.find(s => s.name.toLowerCase().includes('library') || s.name.toLowerCase().includes('reading'));
            if (library) {
                return `📚 The ${library.name} is a peaceful ${library.area_sqm} square meters sanctuary on the ground floor clubhouse. Stocked with books, magazines, and comfortable seating. An ideal quiet space for reading, studying, or focused work.`;
            }
        }
        
        if (amenityType === 'cafeteria') {
            const cafe = groundSpaces.find(s => s.name.toLowerCase().includes('cafeteria') || s.name.toLowerCase().includes('cafe'));
            if (cafe) {
                return `☕ The ${cafe.name} is a modern ${cafe.area_sqm} square meters dining space on the ground floor clubhouse. Serving coffee, snacks, and light meals throughout the day. A great spot to grab a bite or socialize with neighbors.`;
            }
        }
        
        if (amenityType === 'garden') {
            const garden = groundSpaces.find(s => s.name.toLowerCase().includes('garden') || s.name.toLowerCase().includes('landscape'));
            if (garden) {
                return `🌳 The ${garden.name} is a beautiful ${garden.area_sqm} square meters outdoor space on the ground floor. Featuring lush greenery, walking paths, seating areas, and water features. Perfect for morning walks, evening strolls, or simply connecting with nature.`;
            }
        }
        
        if (amenityType === 'yoga') {
            const yoga = roofSpaces.find(s => s.name.toLowerCase().includes('yoga') || s.name.toLowerCase().includes('meditation'));
            if (yoga) {
                return `🧘 The ${yoga.name} is a serene ${yoga.area_sqm} square meters space on the rooftop clubhouse. Perfect for yoga, meditation, and mindfulness practices with fresh air and inspiring views. Start or end your day in this peaceful setting.`;
            }
        }
        
        if (amenityType === 'barbecue') {
            const bbq = roofSpaces.find(s => s.name.toLowerCase().includes('barbecue') || s.name.toLowerCase().includes('bbq'));
            if (bbq) {
                return `🍖 The ${bbq.name} is a dedicated ${bbq.area_sqm} square meters outdoor space on the rooftop clubhouse. Equipped with grills and seating for outdoor dining. Perfect for weekend gatherings, parties, or enjoying grilled meals with family and friends.`;
            }
        }
        
        return this.describeAllAmenities(data);
    }

    describeRoofClubhouse(data) {
        const spaces = data.amenities.roof_clubhouse.spaces;
        const totalArea = spaces.reduce((sum, s) => sum + s.area_sqm, 0);
        const amenityList = spaces.map(s => `• ${s.name} (${s.area_sqm} square meters)`).join('\n');
        return `🏙️ **Rooftop Clubhouse** at ${data.project.name}\n\n${data.amenities.roof_clubhouse.description}\n\nSpanning ${totalArea} square meters with panoramic city views:\n${amenityList}\n\nExperience luxury at new heights with world-class amenities and breathtaking vistas!`;
    }
    
    describeGroundClubhouse(data) {
        const spaces = data.amenities.ground_floor_clubhouse.spaces;
        const totalArea = spaces.reduce((sum, s) => sum + s.area_sqm, 0);
        const amenityList = spaces.map(s => `• ${s.name} (${s.area_sqm} square meters)`).join('\n');
        return `🏛️ **Ground Floor Clubhouse** at ${data.project.name}\n\n${data.amenities.ground_floor_clubhouse.description}\n\nSpanning ${totalArea} square meters:\n${amenityList}\n\nYour gateway to luxury living with premium facilities right at your doorstep!`;
    }
    
    describeBothClubhouses(data) {
        const roofSpaces = data.amenities.roof_clubhouse.spaces;
        const groundSpaces = data.amenities.ground_floor_clubhouse.spaces;
        const roofArea = roofSpaces.reduce((sum, s) => sum + s.area_sqm, 0);
        const groundArea = groundSpaces.reduce((sum, s) => sum + s.area_sqm, 0);
        const roofList = roofSpaces.map(s => `  • ${s.name}`).join('\n');
        const groundList = groundSpaces.map(s => `  • ${s.name}`).join('\n');
        
        return `🏢 ${data.project.name} features **TWO world-class clubhouses** for residents:\n\n🏛️ **Ground Floor Clubhouse** (${groundArea} square meters):\n${groundList}\n\n🏙️ **Rooftop Clubhouse** (${roofArea} square meters):\n${roofList}\n\nExperience the best of both worlds - convenience at ground level and luxury with a view at the top! Would you like to know more about a specific clubhouse or amenity?`;
    }
    
    describeAllAmenities(data) {
        return this.describeBothClubhouses(data);
    }
    
    describeAmenities(data) {
        return this.describeBothClubhouses(data);
    }

    describeUnitTypes(data) {
        const units = data.floors.simplex_template.units;
        const descriptions = units.map(u => {
            const bedroomCount = u.unit_type.replace('BHK', '');
            const roomCount = u.rooms.length;
            return `${u.unit_type} apartments (${u.count} per floor): ${u.total_area_sqm} square meters with ${roomCount} distinct spaces including living room, dining area, kitchen, ${bedroomCount} bedrooms, bathrooms, and balcony`;
        }).join('. ');
        
        return `${data.project.name} offers premium apartment options: ${descriptions}. Each unit is designed with modern architecture and optimal space utilization.`;
    }

    describeDuplexUnits(data) {
        const duplex = data.floors.duplex;
        const unit = duplex.units[0];
        const lowerRooms = unit.levels.lower.rooms.map(r => r.name).join(', ');
        const upperRooms = unit.levels.upper.rooms.map(r => r.name).join(', ');
        
        return `${data.project.name} features exclusive ${unit.total_area_sqm} square meter duplex residences on floors ${duplex.floors[0]} and ${duplex.floors[1]}. Lower level (Floor ${duplex.floors[0]}) has: ${lowerRooms}. Upper level (Floor ${duplex.floors[1]}) features: ${upperRooms}. These are ultra-luxury homes with double-height spaces and private terraces.`;
    }

    describeProjectSummary(data) {
        const simplex = data.floor_types.simplex;
        const duplex = data.floor_types.duplex;
        const totalUnits = data.floors.simplex_template.units.reduce((sum, u) => sum + u.count, 0) * (simplex.range[1] - simplex.range[0] + 1);
        
        return `${data.project.name} is a prestigious ${data.project.type} located in ${data.project.location}. This architectural masterpiece spans ${data.project.total_floors} floors with approximately ${totalUnits} residences. Floors ${simplex.range[0]}-${simplex.range[1]} offer spacious simplex apartments in 3BHK and 4BHK configurations. The crown jewels are the exclusive duplex penthouses on floors ${duplex.floors[0]}-${duplex.floors[1]}. The building features TWO world-class clubhouses: a ground floor clubhouse with swimming pool, spa, banquet hall, and more, plus a rooftop clubhouse with gym, games area, sky lounge, multipurpose hall, and open terrace offering panoramic city views. Every detail is crafted for modern, upscale living.`;
    }

    stopSpeech() {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            this.isSpeaking = false;
            this.stopSpeechButton.style.display = 'none';
            this.addSystemMessage('⏹️ Speech stopped');
            console.log('⏹️ Speech synthesis stopped by user');
        }
    }

    speakAnswer(text) {
        if (!('speechSynthesis' in window)) {
            console.log('⚠️ Text-to-speech not supported in this browser');
            return;
        }

        // Cancel any ongoing speech
        window.speechSynthesis.cancel();
        
        // Show stop button
        this.isSpeaking = true;
        this.stopSpeechButton.style.display = 'flex';
        
        const utterance = new SpeechSynthesisUtterance(text);
        
        // Enhanced audio settings for clarity
        utterance.rate = 0.85;      // Slightly slower for clarity
        utterance.pitch = 1.1;      // Slightly higher pitch for female voice
        utterance.volume = 1.0;     // Maximum volume
        utterance.lang = 'en-US';   // English US
        
        // Function to select and use voice
        const selectAndSpeak = () => {
            const voices = window.speechSynthesis.getVoices();
            console.log('🔊 Available voices:', voices.length);
            
            // Log all available voices for debugging
            voices.forEach((voice, index) => {
                console.log(`${index}: ${voice.name} (${voice.lang}) - ${voice.gender || 'unknown'}`);
            });
            
            // Priority order for female voices
            const femaleVoicePatterns = [
                // Windows voices
                /Microsoft Zira/i,
                /Microsoft Susan/i,
                /Microsoft Heera/i,
                // Google voices
                /Google US English Female/i,
                /Google UK English Female/i,
                // Apple voices
                /Samantha/i,
                /Victoria/i,
                /Kate/i,
                /Karen/i,
                /Moira/i,
                /Fiona/i,
                // Any female voice
                /Female/i,
                /Woman/i
            ];
            
            let selectedVoice = null;
            
            // Try each pattern in priority order
            for (const pattern of femaleVoicePatterns) {
                selectedVoice = voices.find(v => 
                    pattern.test(v.name) && v.lang.startsWith('en')
                );
                if (selectedVoice) {
                    console.log('✅ Selected voice by pattern:', pattern, '→', selectedVoice.name);
                    break;
                }
            }
            
            // Fallback: any English voice (usually default is decent)
            if (!selectedVoice) {
                selectedVoice = voices.find(v => v.lang.startsWith('en-US')) || 
                               voices.find(v => v.lang.startsWith('en'));
                if (selectedVoice) {
                    console.log('⚠️ Using fallback voice:', selectedVoice.name);
                }
            }
            
            if (selectedVoice) {
                utterance.voice = selectedVoice;
                console.log('🔊 Final voice selection:', selectedVoice.name, `(${selectedVoice.lang})`);
            } else {
                console.log('⚠️ No suitable voice found, using system default');
            }
            
            // Add event listeners for debugging
            utterance.onstart = () => {
                console.log('🎤 Speech started');
                this.isSpeaking = true;
                this.stopSpeechButton.style.display = 'flex';
            };
            
            utterance.onend = () => {
                console.log('✅ Speech completed');
                this.isSpeaking = false;
                this.stopSpeechButton.style.display = 'none';
            };
            
            utterance.onerror = (event) => {
                console.error('❌ Speech error:', event.error);
                this.isSpeaking = false;
                this.stopSpeechButton.style.display = 'none';
            };
            
            // Ensure speech synthesis is ready
            if (window.speechSynthesis.paused) {
                window.speechSynthesis.resume();
            }
            
            window.speechSynthesis.speak(utterance);
            
            // Show user feedback
            this.addSystemMessage('🔊 Speaking response...');
        };
        
        // Load voices if needed
        const voices = window.speechSynthesis.getVoices();
        if (voices.length === 0) {
            console.log('⏳ Waiting for voices to load...');
            window.speechSynthesis.onvoiceschanged = () => {
                console.log('✅ Voices loaded');
                selectAndSpeak();
            };
        } else {
            selectAndSpeak();
        }
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Initializing Voice to Text System...');
    window.voiceToText = new VoiceToTextSystem();
    console.log('✅ Voice to Text System initialized');
});
