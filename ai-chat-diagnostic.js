// Voice to Text + Building Q&A System - DIAGNOSTIC VERSION
class VoiceToTextSystem {
    constructor() {
        this.searchInput = document.getElementById('search-input');
        this.micButton = document.getElementById('mic-button');
        this.chatMessages = document.getElementById('chat-messages');

        this.isRecording = false;
        this.recognition = null;
        this.buildingData = null;
        this.curr_floor = null;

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
            this.addSystemMessage('❌ Speech recognition not supported. Use Chrome or Edge browser.');
            console.error('Speech recognition not supported');
            this.addSystemMessage('💡 You can still type your commands in the search bar!');
            return;
        }

        this.recognition = new SpeechRecognition();
        this.recognition.continuous = false;
        this.recognition.interimResults = false;
        this.recognition.lang = 'en-US';
        
        // Important: Set maxAlternatives to get better results
        this.recognition.maxAlternatives = 1;

        this.recognition.onstart = () => {
            console.log('🎤 Speech recognition started');
            this.isRecording = true;
            this.micButton.classList.add('recording');
            this.micButton.innerHTML = this.stopIconSVG;
            this.searchInput.placeholder = 'Listening... speak now!';
        };

        this.recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            const confidence = event.results[0][0].confidence;
            console.log('📝 Transcript:', transcript, '(Confidence:', confidence + ')');
            this.handleTranscription(transcript);
        };

        this.recognition.onerror = (event) => {
            console.error('❌ Speech recognition error:', event.error);
            console.error('Error details:', event);
            this.stopRecording();
            
            if (event.error === 'not-allowed') {
                this.addSystemMessage('❌ Microphone access denied. Click the lock icon in address bar and allow microphone access.');
            } else if (event.error === 'no-speech') {
                this.addSystemMessage('⚠️ No speech detected. Click mic and speak clearly.');
            } else if (event.error === 'network') {
                this.addSystemMessage('❌ Network error. This might be due to:');
                this.addSystemMessage('1. Firewall blocking Google Speech API');
                this.addSystemMessage('2. Need to use HTTPS or localhost');
                this.addSystemMessage('3. Browser needs restart');
                this.addSystemMessage('💡 TIP: Type your command in the search bar instead!');
                
                // Check connection
                if (!navigator.onLine) {
                    this.addSystemMessage('⚠️ You appear to be OFFLINE. Connect to internet.');
                } else {
                    this.addSystemMessage('✅ Internet connection detected.');
                    this.addSystemMessage('💡 Try: Close browser completely, reopen, and try again.');
                }
            } else if (event.error === 'audio-capture') {
                this.addSystemMessage('❌ Microphone error. Check if another app is using the microphone.');
            } else if (event.error === 'aborted') {
                this.addSystemMessage('⚠️ Speech recognition was stopped.');
            } else {
                this.addSystemMessage(`❌ Error: ${event.error}. Type your command instead!`);
            }
        };

        this.recognition.onend = () => {
            console.log('🎤 Speech recognition ended');
            this.stopRecording();
        };

        this.addSystemMessage('✅ Speech recognition ready! Click mic to speak or type commands.');
        console.log('✅ Speech recognition initialized');
        console.log('Browser:', navigator.userAgent);
        console.log('Online:', navigator.onLine);
        console.log('Location:', window.location.href);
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
            this.addSystemMessage('🏙️ Building data loaded.');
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
        this.addSystemMessage('Welcome to SKYVEN! Click mic to speak OR type your command. Example: "Take me to floor 44"');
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

    attachEventListeners() {
        if (this.micButton) {
            this.micButton.addEventListener('click', () => {
                if (!this.recognition) {
                    this.addSystemMessage('❌ Microphone not available. Please TYPE your command instead!');
                    if (this.searchInput) {
                        this.searchInput.focus();
                        this.searchInput.placeholder = 'Type your command here...';
                    }
                    return;
                }

                if (this.isRecording) {
                    this.stopRecording();
                } else {
                    this.startRecording();
                }
            });
        }

        if (this.searchInput) {
            // Make input not readonly so typing works
            this.searchInput.removeAttribute('readonly');
            
            this.searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && this.searchInput.value.trim()) {
                    this.handleTranscription(this.searchInput.value.trim());
                    this.searchInput.value = '';
                }
            });
            
            // Show cursor when clicking input
            this.searchInput.addEventListener('focus', () => {
                this.searchInput.placeholder = 'Type command and press Enter...';
            });
            
            this.searchInput.addEventListener('blur', () => {
                if (!this.searchInput.value) {
                    this.searchInput.placeholder = 'Click mic to speak or type here...';
                }
            });
        }
    }

    startRecording() {
        if (!this.recognition) {
            this.addSystemMessage('❌ Speech recognition not initialized. Type instead!');
            return;
        }

        try {
            console.log('🎤 Attempting to start speech recognition...');
            this.recognition.start();
        } catch (error) {
            console.error('Error starting recognition:', error);
            this.addSystemMessage('❌ Could not start microphone. Try typing your command instead!');
            if (this.searchInput) {
                this.searchInput.focus();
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
        
        // Navigation patterns
        if (msg.match(/take me (to|inside|to inside).*floor\s*(\d+)/i)) {
            const match = msg.match(/floor\s*(\d+)/i);
            if (match) {
                const floorNum = parseInt(match[1], 10);
                this.curr_floor = floorNum;
                return this.describeFloor(floorNum, this.buildingData);
            }
        }

        // Alternative navigation
        if (msg.match(/go to floor|floor number/i)) {
            const match = msg.match(/(\d+)/);
            if (match) {
                const floorNum = parseInt(match[1], 10);
                this.curr_floor = floorNum;
                return this.describeFloor(floorNum, this.buildingData);
            }
        }

        // Current floor
        if (msg.match(/where am i|current floor|what floor|which floor/i)) {
            if (this.curr_floor !== null) {
                return `You are currently on floor ${this.curr_floor}.`;
            }
            return "You haven't navigated to any floor yet. Try: 'take me to floor 25'";
        }

        // Room queries
        if (msg.match(/(tell me about|show me|describe|what about|where is).*(bedroom|kitchen|living|dining|bathroom|toilet|balcony|terrace)/i)) {
            const roomMatch = msg.match(/(bedroom|kitchen|living|dining|bathroom|toilet|balcony|terrace)/i);
            if (roomMatch && this.curr_floor !== null) {
                return this.describeRoom(roomMatch[1], this.curr_floor, this.buildingData);
            }
            return "Please navigate to a floor first: 'take me to floor 25'";
        }

        // Amenities
        if (msg.match(/amenities|facilities|clubhouse|gym|games|lounge|terrace|roof/i)) {
            return this.describeAmenities(this.buildingData);
        }

        // Overview
        if (msg.match(/overview|summary|about|building|project|skyven/i)) {
            return this.describeProjectSummary(this.buildingData);
        }

        // Total floors
        if (msg.match(/how many floors|total floors/i)) {
            return `${this.buildingData.project.name} has ${this.buildingData.project.total_floors} floors in total.`;
        }

        // Default
        return "I can help you navigate SKYVEN. Try: 'Take me to floor 25', 'Tell me about the gym', or 'What amenities are available?'";
    }

    describeRoom(roomQuery, currentFloor, data) {
        if (currentFloor === null) return "Please navigate to a floor first.";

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
                if (room.name.toLowerCase().includes(roomQuery)) {
                    allRooms.push({ ...room, unitType: unit.unit_type });
                }
            });
        });

        if (allRooms.length === 0) {
            const available = tmpl.units[0].rooms.map(r => r.name).join(', ');
            return `I couldn't find a ${roomQuery} on floor ${floor}. Available rooms: ${available}.`;
        }

        if (allRooms.length === 1) {
            const room = allRooms[0];
            return `The ${room.name} on floor ${floor} in the ${room.unitType} apartment is ${room.size_m[0]} meters by ${room.size_m[1]} meters, with ${room.area_sqm} square meters.`;
        }

        const descriptions = allRooms.map(room => 
            `${room.unitType}: ${room.size_m[0]} by ${room.size_m[1]} meters`
        ).join('. ');
        
        return `Floor ${floor} has ${allRooms.length} ${roomQuery} options. ${descriptions}.`;
    }

    describeRoomInDuplex(roomQuery, floor, data) {
        const unit = data.floors.duplex.units[0];
        const duplexFloors = data.floors.duplex.floors;
        
        let rooms = floor === duplexFloors[0] ? unit.levels.lower.rooms : unit.levels.upper.rooms;
        const matchedRoom = rooms.find(r => r.name.toLowerCase().includes(roomQuery));
        
        if (matchedRoom) {
            return `The ${matchedRoom.name} on floor ${floor} is ${matchedRoom.size_m[0]} by ${matchedRoom.size_m[1]} meters.`;
        }

        const available = rooms.map(r => r.name).join(', ');
        return `No ${roomQuery} found on floor ${floor}. Available: ${available}.`;
    }

    describeFloor(floor, data) {
        const { simplex, duplex } = data.floor_types;

        if (floor >= simplex.range[0] && floor <= simplex.range[1]) {
            return this.describeSimplexFloor(floor, data);
        }

        if (duplex.floors.includes(floor)) {
            return this.describeDuplexFloor(floor, data);
        }

        return `Floor ${floor} is outside range. ${data.project.name} has ${data.project.total_floors} floors.`;
    }

    describeSimplexFloor(floor, data) {
        const tmpl = data.floors.simplex_template;
        const units = tmpl.units;
        const totalUnits = units.reduce((sum, u) => sum + u.count, 0);
        const unitSummary = units.map(u => {
            const bedrooms = u.unit_type.replace('BHK', ' bedroom');
            return `${u.count} ${bedrooms} apartments`;
        }).join(' and ');

        return `You are on floor ${floor} of ${data.project.name}. This floor has ${totalUnits} apartments: ${unitSummary}. Each unit includes living room, dining, kitchen, bedrooms, and bathrooms.`;
    }

    describeDuplexFloor(floor, data) {
        const unit = data.floors.duplex.units[0];
        const duplexFloors = data.floors.duplex.floors;
        
        let levelInfo;
        if (floor === duplexFloors[0]) {
            const rooms = unit.levels.lower.rooms.map(r => r.name).join(', ');
            levelInfo = `Lower level with: ${rooms}`;
        } else {
            const rooms = unit.levels.upper.rooms.map(r => r.name).join(', ');
            levelInfo = `Upper level with: ${rooms}`;
        }

        return `Floor ${floor} is part of a luxurious ${unit.total_area_sqm} square meter duplex. ${levelInfo}.`;
    }

    describeAmenities(data) {
        const spaces = data.amenities.roof_clubhouse.spaces;
        const amenityList = spaces.map(s => `${s.name} with ${s.area_sqm} square meters`).join(', ');
        return `The roof clubhouse features: ${amenityList}. All on the rooftop level.`;
    }

    describeProjectSummary(data) {
        const simplex = data.floor_types.simplex;
        const duplex = data.floor_types.duplex;
        return `${data.project.name} is a luxury ${data.project.type} in ${data.project.location} with ${data.project.total_floors} floors. Floors ${simplex.range[0]} to ${simplex.range[1]} have simplex apartments. Floors ${duplex.floors[0]} and ${duplex.floors[1]} house duplex residences. Rooftop has a clubhouse.`;
    }

    speakAnswer(text) {
        if (!('speechSynthesis' in window)) {
            console.log('⚠️ Text-to-speech not supported');
            return;
        }

        window.speechSynthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.9;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        
        const selectAndSpeak = () => {
            const voices = window.speechSynthesis.getVoices();
            const preferredVoice = voices.find(v => 
                v.name.includes('Female') || 
                v.name.includes('Zira') || 
                v.name.includes('Samantha') ||
                v.name.includes('Google US English')
            ) || voices.find(v => v.lang.startsWith('en'));
            
            if (preferredVoice) {
                utterance.voice = preferredVoice;
                console.log('🔊 Using voice:', preferredVoice.name);
            }
            
            window.speechSynthesis.speak(utterance);
        };
        
        const voices = window.speechSynthesis.getVoices();
        if (voices.length === 0) {
            window.speechSynthesis.onvoiceschanged = selectAndSpeak;
        } else {
            selectAndSpeak();
        }
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Initializing Voice to Text System (DIAGNOSTIC VERSION)...');
    window.voiceToText = new VoiceToTextSystem();
    console.log('✅ Voice to Text System initialized');
});
