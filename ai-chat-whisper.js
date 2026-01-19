// Voice to Text + Building Q&A System using Faster Whisper
class VoiceToTextSystem {
    constructor() {
        this.searchInput = document.getElementById('search-input');
        this.micButton = document.getElementById('mic-button');
        this.stopSpeechButton = document.getElementById('stop-speech-button');
        this.chatMessages = document.getElementById('chat-messages');

        this.isRecording = false;
        this.isSpeaking = false;
        this.buildingData = null;
        this.curr_floor = null;
        this.micPermissionGranted = false;
        this.retryAttempts = 0;
        this.maxRetries = 3;

        // Audio recording variables
        this.mediaRecorder = null;
        this.audioChunks = [];
        this.audioStream = null;
        this.currentAudio = null;

        // Whisper server configuration
        this.whisperServerUrl = 'http://localhost:5000';

        this.micIconSVG = `<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
                    <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
                </svg>`;
        this.stopIconSVG = `<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="6" y="6" width="12" height="12" rx="2"/>
                </svg>`;

        this.initAudioRecording();
        this.loadBuildingData();
        this.attachEventListeners();
        this.showWelcomeMessage();
    }

    async initAudioRecording() {
        // Check for MediaDevices support
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            this.addSystemMessage('❌ Audio recording not supported in this browser.');
            console.error('MediaDevices API not supported');
            return;
        }

        // Check if Whisper server is available
        try {
            const response = await fetch(`${this.whisperServerUrl}/health`);
            if (response.ok) {
                const data = await response.json();
                this.addSystemMessage(`✅ Whisper transcription ready! Model: ${data.model}. Click mic to start speaking.`);
                console.log('✅ Whisper server connected:', data);
            } else {
                throw new Error('Server not responding');
            }
        } catch (error) {
            this.addErrorMessage(
                '⚠️ Whisper Server Not Running',
                'The transcription server is not available.',
                [
                    '1. Make sure you\'ve installed Python requirements',
                    '2. Run start-whisper-server.bat (Windows) or start-whisper-server.sh (Mac/Linux)',
                    '3. Wait for the server to start on http://localhost:5000',
                    '4. Refresh this page',
                    '5. Or use text input instead!'
                ]
            );
            console.error('Whisper server not available:', error);
        }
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
                    description: 'Luxury amenities on the rooftop with panoramic city views',
                    spaces: [
                        { name: 'Gym', area_sqm: 220 },
                        { name: 'Indoor Games', area_sqm: 180 },
                        { name: 'Sky Lounge', area_sqm: 150 },
                        { name: 'Multipurpose Hall', area_sqm: 300 },
                        { name: 'Open Terrace', area_sqm: 400 },
                    ],
                },
                ground_floor_clubhouse: {
                    description: 'Premium facilities at ground level for easy access',
                    spaces: [
                        { name: 'Swimming Pool', area_sqm: 350 },
                        { name: 'Spa & Wellness', area_sqm: 200 },
                        { name: 'Banquet Hall', area_sqm: 400 },
                        { name: 'Kids Play Area', area_sqm: 180 },
                        { name: 'Residents Lounge', area_sqm: 150 },
                        { name: 'Library', area_sqm: 120 },
                        { name: 'Cafeteria', area_sqm: 200 },
                        { name: 'Landscaped Garden', area_sqm: 600 },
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
            this.startRecording();
        };

        buttonDiv.appendChild(button);
        this.chatMessages.appendChild(buttonDiv);
        this.scrollToBottom();
    }

    attachEventListeners() {
        if (this.micButton) {
            this.micButton.addEventListener('click', () => {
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
        try {
            // Request microphone access
            this.audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
            console.log('✅ Microphone access granted');
            this.micPermissionGranted = true;
            
            // Create MediaRecorder with supported format
            this.audioChunks = [];
            
            // Try different formats based on browser support
            let options = { mimeType: 'audio/webm' };
            if (!MediaRecorder.isTypeSupported('audio/webm')) {
                if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
                    options = { mimeType: 'audio/webm;codecs=opus' };
                } else if (MediaRecorder.isTypeSupported('audio/ogg;codecs=opus')) {
                    options = { mimeType: 'audio/ogg;codecs=opus' };
                } else {
                    options = {}; // Use default
                }
            }
            
            console.log('Using audio format:', options.mimeType || 'default');
            this.mediaRecorder = new MediaRecorder(this.audioStream, options);

            this.mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    this.audioChunks.push(event.data);
                }
            };

            this.mediaRecorder.onstop = async () => {
                console.log('🎤 Recording stopped, processing...');
                await this.processRecording();
            };

            this.mediaRecorder.onerror = (event) => {
                console.error('MediaRecorder error:', event.error);
                this.addSystemMessage('❌ Recording error. Please try again.');
                this.stopRecording();
            };

            // Start recording
            this.mediaRecorder.start();
            this.isRecording = true;
            this.micButton.classList.add('recording');
            this.micButton.innerHTML = this.stopIconSVG;
            this.searchInput.placeholder = 'Listening... speak now!';
            this.addSystemMessage('🎤 Recording... Click mic again to stop.');
            console.log('🎤 Recording started');
            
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
            } else {
                this.addSystemMessage('❌ Could not start microphone. Try typing your question instead!');
                this.showRetryButton();
            }
        }
    }

    stopRecording() {
        if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
            this.mediaRecorder.stop();
        }

        if (this.audioStream) {
            this.audioStream.getTracks().forEach(track => track.stop());
            this.audioStream = null;
        }

        this.isRecording = false;
        this.micButton.classList.remove('recording');
        this.micButton.innerHTML = this.micIconSVG;
        this.searchInput.placeholder = 'Click mic to speak or type here...';
    }

    /**
     * Send command to Unreal Engine via Pixel Streaming
     * @param {string} command - The command to send (e.g., "floor|28", "entrance", etc.)
     */
    sendTextToUnreal(command) {
        console.log('🎮 Sending command to Unreal Engine:', command);
        
        // Create the message object for Unreal
        const message = {
            type: "AI_COMMAND",
            command: command
        };
        
        // Check if Pixel Streaming is available
        if (!window.pixelStreaming) {
            console.warn('⚠️ Pixel Streaming not ready. Command not sent to Unreal.');
            console.log('💡 This is NORMAL when testing in browser. It WILL work in Pixel Streaming.');
            console.log('📦 Command that would be sent:', JSON.stringify(message, null, 2));
            
            // Show visual feedback in UI that command is ready
            this.addSystemMessage(`✅ Command ready for Unreal: ${command}`);
            return false;
        }

        try {
            // Send to Unreal Engine via Pixel Streaming
            console.log('📤 Sending to Unreal via emitUIInteraction:', message);
            window.pixelStreaming.emitUIInteraction(message);
            console.log('✅ Command sent to Unreal successfully:', message);
            return true;
        } catch (error) {
            console.error('❌ Error sending command to Unreal:', error);
            return false;
        }
    }

    async processRecording() {
        try {
            // Create blob from recorded chunks
            const audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' });
            console.log('📦 Audio blob created:', audioBlob.size, 'bytes');

            if (audioBlob.size < 100) {
                this.addSystemMessage('⚠️ Recording too short. Please try again and speak clearly.');
                return;
            }

            // Show processing message
            this.addSystemMessage('🔄 Transcribing audio...');
            this.showTypingIndicator();

            // Send to Whisper server - get command
            const formData = new FormData();
            formData.append('audio', audioBlob, 'recording.webm');

            console.log('Sending audio to:', `${this.whisperServerUrl}/transcribe`);
            
            const response = await fetch(`${this.whisperServerUrl}/transcribe`, {
                method: 'POST',
                body: formData
            });

            this.removeTypingIndicator();

            console.log('Server response status:', response.status);

            if (!response.ok) {
                const errorText = await response.text();
                console.error('Server error:', errorText);
                throw new Error(`Server returned ${response.status}: ${errorText}`);
            }

            const result = await response.json();
            console.log('API Response:', result);

            if (result.command) {
                const command = result.command;
                
                console.log('🎯 Command received:', command);
                
                // Store command
                this.lastCommand = command;
                
                // ✅ STEP 1: Send command to Unreal Engine via Pixel Streaming
                this.sendTextToUnreal(command);
                
                // Get full response with transcript for chat UI
                const fullResponse = await fetch(`${this.whisperServerUrl}/transcribe-full`, {
                    method: 'POST',
                    body: formData
                });
                
                if (fullResponse.ok) {
                    const fullResult = await fullResponse.json();
                    if (fullResult.transcript) {
                        this.handleTranscription(fullResult.transcript);
                    }
                } else {
                    // Fallback: use command as text
                    this.handleTranscription(command);
                }
            } else {
                throw new Error('Invalid response format - no command received');
            }

        } catch (error) {
            console.error('Error processing recording:', error);
            this.removeTypingIndicator();
            
            let errorDetails = error.message || 'Unknown error';
            
            this.addErrorMessage(
                '❌ Transcription Error',
                `Could not transcribe your audio: ${errorDetails}`,
                [
                    '1. Make sure the Whisper server is running at http://localhost:5000',
                    '2. Check browser console (F12) for detailed errors',
                    '3. Try speaking for at least 2-3 seconds',
                    '4. Or use text input instead!'
                ]
            );
            this.showRetryButton();
        }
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
        
        // Entrance/Lobby/Reception queries
        if (msg.match(/entrance|entry|lobby|reception|main door|front door|gate|entry point|ground level|start/i) && 
            msg.match(/take me|go to|show me|navigate|visit|bring me/i)) {
            this.curr_floor = null;
            return this.describeEntrance(this.buildingData);
        }
        
        // Navigation patterns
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

        // Room-specific queries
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

        // Amenity queries
        if (msg.match(/amenities|facilities|clubhouse|club house|gym|gymnasium|fitness|games|game room|lounge|terrace|roof|rooftop|swimming|pool|multipurpose|hall|ground floor|library|spa|kids|play area|cafeteria|banquet|garden|yoga|meditation|barbecue|bbq/i)) {
            if (msg.match(/roof|rooftop|top|sky/i) && msg.match(/clubhouse|club house|amenities|facilities/i)) {
                return this.describeRoofClubhouse(this.buildingData);
            }
            
            if (msg.match(/ground|ground floor|below|entrance|lobby/i) && msg.match(/clubhouse|club house|amenities|facilities/i)) {
                return this.describeGroundClubhouse(this.buildingData);
            }
            
            if (msg.match(/clubhouse|club house/i) && !msg.match(/roof|rooftop|ground|floor/i)) {
                return this.describeBothClubhouses(this.buildingData);
            }
            
            // Specific amenity checks
            if (msg.includes('gym') || msg.includes('fitness')) {
                return this.describeSpecificAmenity('gym', this.buildingData, msg);
            }
            if (msg.includes('game') || msg.includes('indoor game')) {
                return this.describeSpecificAmenity('games', this.buildingData, msg);
            }
            if (msg.includes('pool') || msg.includes('swimming')) {
                return this.describeSpecificAmenity('pool', this.buildingData, msg);
            }
            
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

        // Floor height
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

        return `I'm not sure I understood that. I can help you: Navigate to specific floors ("take me to floor 15"), Learn about amenities ("what amenities are available"), Explore rooms on a floor, or Get building information. What would you like to know?`;
    }

    describeRoom(roomQuery, currentFloor, data) {
        if (currentFloor === null) {
            return "Please navigate to a floor first.";
        }

        if (currentFloor >= data.floor_types.simplex.range[0] && 
            currentFloor <= data.floor_types.simplex.range[1]) {
            return this.describeRoomInSimplex(roomQuery, currentFloor, data);
        }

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
            return `I couldn't find a room matching "${roomQuery}" on floor ${floor}. Available rooms include: ${roomList}.`;
        }

        if (allRooms.length === 1) {
            const room = allRooms[0];
            const sqft = (room.area_sqm * 10.764).toFixed(0);
            return `The ${room.name} in the ${room.unitType} apartment on floor ${floor} measures ${room.size_m[0]} meters by ${room.size_m[1]} meters (${room.area_sqm} square meters or approximately ${sqft} square feet).`;
        }

        const descriptions = allRooms.map((room, idx) => {
            const sqft = (room.area_sqm * 10.764).toFixed(0);
            return `${room.unitType}: ${room.size_m[0]}m × ${room.size_m[1]}m (${room.area_sqm} sqm / ${sqft} sqft)`;
        }).join('; ');
        
        return `On floor ${floor}, there are ${allRooms.length} different ${roomQuery} configurations: ${descriptions}.`;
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

        if (floor < 1 || floor > data.project.total_floors) {
            return `Floor ${floor} is out of range. ${data.project.name} has floors 1 to ${data.project.total_floors}.`;
        }

        if (floor >= simplex.range[0] && floor <= simplex.range[1]) {
            return this.describeSimplexFloor(floor, data);
        }

        if (duplex.floors.includes(floor)) {
            return this.describeDuplexFloor(floor, data);
        }

        return `Floor ${floor} information is not available.`;
    }

    describeEntrance(data) {
        const simplexFloors = data.floor_types.simplex.range[1] - data.floor_types.simplex.range[0] + 1;
        const roofAmenities = data.amenities.roof_clubhouse.spaces.length;
        const groundAmenities = data.amenities.ground_floor_clubhouse.spaces.length;
        
        return `🏢 Welcome to ${data.project.name}! You are at the grand entrance of this ${data.project.type} in ${data.project.location}. The building features ${data.project.total_floors} floors with ${simplexFloors} floors of luxury apartments and exclusive duplex penthouses at the top. We have two clubhouses: ground floor with ${groundAmenities} amenities, and rooftop with ${roofAmenities} luxury facilities. Would you like to explore a specific floor?`;
    }

    describeSimplexFloor(floor, data) {
        const tmpl = data.floors.simplex_template;
        const units = tmpl.units;
        const totalUnits = units.reduce((sum, u) => sum + u.count, 0);
        const unitDetails = units.map((u) => `${u.count} × ${u.unit_type} (${u.total_area_sqm} sqm each)`).join(' and ');

        return `Floor ${floor} of ${data.project.name} features ${totalUnits} premium residences: ${unitDetails}. The floor has ${tmpl.core.lifts} elevators and ${tmpl.core.staircases} staircases.`;
    }

    describeDuplexFloor(floor, data) {
        const unit = data.floors.duplex.units[0];
        const duplexFloors = data.floors.duplex.floors;
        const totalSqft = (unit.total_area_sqm * 10.764).toFixed(0);
        
        let levelInfo;
        if (floor === duplexFloors[0]) {
            const rooms = unit.levels.lower.rooms.map(r => r.name).join(', ');
            levelInfo = `Lower level features: ${rooms}.`;
        } else {
            const rooms = unit.levels.upper.rooms.map(r => r.name).join(', ');
            levelInfo = `Upper level features: ${rooms}.`;
        }

        return `Floor ${floor} is part of the exclusive duplex penthouse spanning ${unit.total_area_sqm} sqm (${totalSqft} sqft) across floors ${duplexFloors[0]}-${duplexFloors[1]}. ${levelInfo}`;
    }

    describeSpecificAmenity(amenityType, data, msg) {
        const roofSpaces = data.amenities.roof_clubhouse.spaces;
        const groundSpaces = data.amenities.ground_floor_clubhouse.spaces;
        
        if (amenityType === 'gym') {
            const gym = roofSpaces.find(s => s.name.toLowerCase().includes('gym'));
            if (gym) return `🏋️ The ${gym.name} is a ${gym.area_sqm} sqm state-of-the-art facility on the rooftop clubhouse with modern equipment and panoramic city views.`;
        }
        
        if (amenityType === 'games') {
            const games = roofSpaces.find(s => s.name.toLowerCase().includes('game'));
            if (games) return `🎮 The ${games.name} spans ${games.area_sqm} sqm on the rooftop for various indoor sports and activities.`;
        }
        
        if (amenityType === 'pool') {
            const pool = groundSpaces.find(s => s.name.toLowerCase().includes('pool'));
            if (pool) return `🏊 The ${pool.name} is a luxurious ${pool.area_sqm} sqm facility on the ground floor, temperature-controlled year-round.`;
        }
        
        return this.describeAllAmenities(data);
    }

    describeRoofClubhouse(data) {
        const spaces = data.amenities.roof_clubhouse.spaces;
        const totalArea = spaces.reduce((sum, s) => sum + s.area_sqm, 0);
        const amenityList = spaces.map(s => `${s.name} (${s.area_sqm} sqm)`).join(', ');
        return `🏙️ Rooftop Clubhouse at ${data.project.name}: ${totalArea} sqm with panoramic views. Features: ${amenityList}.`;
    }
    
    describeGroundClubhouse(data) {
        const spaces = data.amenities.ground_floor_clubhouse.spaces;
        const totalArea = spaces.reduce((sum, s) => sum + s.area_sqm, 0);
        const amenityList = spaces.map(s => `${s.name} (${s.area_sqm} sqm)`).join(', ');
        return `🏛️ Ground Floor Clubhouse at ${data.project.name}: ${totalArea} sqm. Features: ${amenityList}.`;
    }
    
    describeBothClubhouses(data) {
        const roofSpaces = data.amenities.roof_clubhouse.spaces;
        const groundSpaces = data.amenities.ground_floor_clubhouse.spaces;
        const roofList = roofSpaces.map(s => s.name).join(', ');
        const groundList = groundSpaces.map(s => s.name).join(', ');
        
        return `${data.project.name} features TWO clubhouses: Ground Floor - ${groundList}. Rooftop - ${roofList}. Would you like to know more about a specific amenity?`;
    }
    
    describeAllAmenities(data) {
        return this.describeBothClubhouses(data);
    }

    describeUnitTypes(data) {
        const units = data.floors.simplex_template.units;
        const descriptions = units.map(u => `${u.unit_type} (${u.total_area_sqm} sqm)`).join(' and ');
        return `${data.project.name} offers: ${descriptions}. Each unit features modern design and optimal space utilization.`;
    }

    describeDuplexUnits(data) {
        const duplex = data.floors.duplex;
        const unit = duplex.units[0];
        return `Exclusive ${unit.total_area_sqm} sqm duplex residences on floors ${duplex.floors[0]}-${duplex.floors[1]} with double-height spaces and private terraces.`;
    }

    describeProjectSummary(data) {
        return `${data.project.name} is a ${data.project.type} in ${data.project.location} with ${data.project.total_floors} floors. Features simplex apartments and duplex penthouses with two world-class clubhouses offering premium amenities.`;
    }

    stopSpeech() {
        // Stop ElevenLabs audio if playing
        if (this.currentAudio) {
            this.currentAudio.pause();
            this.currentAudio.currentTime = 0;
            this.currentAudio = null;
        }
        
        this.isSpeaking = false;
        this.stopSpeechButton.style.display = 'none';
        console.log('⏹️ Speech stopped');
    }

    async speakAnswer(text) {
        try {
            console.log('🔊 Converting text to speech with ElevenLabs...');
            
            this.isSpeaking = true;
            this.stopSpeechButton.style.display = 'flex';
            
            // Call ElevenLabs TTS endpoint
            const response = await fetch(`${this.whisperServerUrl}/text-to-speech`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ text: text })
            });

            if (!response.ok) {
                throw new Error(`TTS failed: ${response.status}`);
            }

            // Get audio blob
            const audioBlob = await response.blob();
            const audioUrl = URL.createObjectURL(audioBlob);
            
            // Create and play audio
            const audio = new Audio(audioUrl);
            
            audio.onended = () => {
                this.isSpeaking = false;
                this.stopSpeechButton.style.display = 'none';
                URL.revokeObjectURL(audioUrl);
                console.log('✅ Speech playback completed');
            };
            
            audio.onerror = (error) => {
                console.error('Audio playback error:', error);
                this.isSpeaking = false;
                this.stopSpeechButton.style.display = 'none';
                URL.revokeObjectURL(audioUrl);
            };
            
            // Store audio reference for stopping
            this.currentAudio = audio;
            
            await audio.play();
            console.log('🔊 Playing ElevenLabs audio...');
            
        } catch (error) {
            console.error('Text-to-speech error:', error);
            this.isSpeaking = false;
            this.stopSpeechButton.style.display = 'none';
            this.addSystemMessage('⚠️ Could not play audio response. Check that Whisper server is running.');
        }
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Initializing Voice to Text System with Faster Whisper...');
    window.voiceToText = new VoiceToTextSystem();
    console.log('✅ Voice to Text System initialized');
});
