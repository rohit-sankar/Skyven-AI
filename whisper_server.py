#!/usr/bin/env python3
"""
Faster Whisper Server for Voice-to-Text Conversion
This server provides a REST API endpoint to convert audio to text using Faster Whisper.
"""

from flask import Flask, request, jsonify, Response
from flask_cors import CORS
from faster_whisper import WhisperModel
import os
import tempfile
import logging
import requests

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# ElevenLabs Configuration
ELEVENLABS_API_KEY = "sk_859fb1bb3f3982ee3376213e282c4cfe95df0cbab84ed807"
ELEVENLABS_VOICE_ID = "21m00Tcm4TlvDq8ikWAM"  # Rachel voice (default)


def parse_command(transcript):
    """
    Parse voice command and return structured command
    """
    text = transcript.lower().strip()
    
    # Floor navigation: "take me to floor 28", "go to 25th floor", etc.
    import re
    floor_patterns = [
        r'(?:take me to|go to|show me|navigate to|visit)?\s*(?:floor|level)\s*(\d+)',
        r'(?:take me to|go to|show me|navigate to|visit)?\s*(\d+)(?:st|nd|rd|th)\s*(?:floor|level)',
        r'(\d+)\s*(?:floor|level)'
    ]
    
    for pattern in floor_patterns:
        floor_match = re.search(pattern, text)
        if floor_match:
            floor_num = floor_match.group(1)
            return f"floor|{floor_num}"
    
    # Specific locations
    if ('roof' in text or 'rooftop' in text or 'top' in text) and 'clubhouse' in text:
        return "roofclubhouse"
    
    if 'ground' in text and 'clubhouse' in text:
        return "groundclubhouse"
    
    if 'entrance' in text or 'entry' in text or 'lobby' in text or 'reception' in text:
        return "entrance"
    
    if 'clubhouse' in text or 'club house' in text:
        return "clubhouse"
    
    # Rooms and amenities - check in order of specificity
    room_mapping = {
        'living room': 'living',
        'living': 'living',
        'dining room': 'dining',
        'dining': 'dining',
        'master bedroom': 'bedroom',
        'bedroom': 'bedroom',
        'kitchen': 'kitchen',
        'bathroom': 'bathroom',
        'toilet': 'toilet',
        'washroom': 'bathroom',
        'balcony': 'balcony',
        'terrace': 'terrace',
        'patio': 'terrace',
        'gym': 'gym',
        'gymnasium': 'gym',
        'fitness': 'gym',
        'swimming pool': 'pool',
        'pool': 'pool',
        'spa': 'spa',
        'wellness': 'spa',
        'lounge': 'lounge',
        'garden': 'garden',
        'landscape': 'garden',
        'library': 'library',
        'reading': 'library',
        'cafeteria': 'cafeteria',
        'cafe': 'cafeteria',
        'coffee': 'cafeteria',
        'game room': 'games',
        'games room': 'games',
        'indoor games': 'games',
        'games': 'games',
        'multipurpose hall': 'hall',
        'banquet hall': 'hall',
        'hall': 'hall',
        'kids play': 'kids',
        'children': 'kids',
        'play area': 'kids'
    }
    
    # Sort by length (longest first) to match more specific terms first
    for room_key in sorted(room_mapping.keys(), key=len, reverse=True):
        if room_key in text:
            return room_mapping[room_key]
    
    # Questions about amenities/features
    if any(word in text for word in ['amenities', 'facilities', 'features', 'what', 'available']):
        if 'roof' in text or 'top' in text:
            return "roofclubhouse"
        elif 'ground' in text:
            return "groundclubhouse"
        else:
            return "clubhouse"
    
    # BHK/Apartment type queries
    if 'bhk' in text or 'apartment' in text or 'flat' in text or 'unit' in text:
        return "apartments"
    
    # Duplex queries
    if 'duplex' in text or 'penthouse' in text:
        return "duplex"
    
    # General info queries
    if any(word in text for word in ['floors', 'levels', 'how many', 'total']):
        return "floors"
    
    if 'height' in text or 'tall' in text:
        return "height"
    
    if any(word in text for word in ['about', 'overview', 'summary', 'describe', 'details']) and any(word in text for word in ['building', 'skyven', 'project', 'property']):
        return "overview"
    
    if any(word in text for word in ['location', 'where', 'address', 'situated']):
        return "location"
    
    # If no specific command found, return original transcript
    return transcript


def command_to_json(command, transcript):
    """
    Convert command string to structured JSON for Unreal Pixel Streaming
    Format: {"type": "AI_COMMAND", "intent": "...", "value": ..., "text": "..."}
    """
    result = {
        "type": "AI_COMMAND",
        "text": transcript  # Original spoken text
    }
    
    # Floor navigation
    if command.startswith("floor|"):
        floor_number = command.split("|")[1]
        result["intent"] = "GoToFloor"
        result["value"] = int(floor_number)
        return result
    
    # Amenity navigation
    if command == "roofclubhouse":
        result["intent"] = "NavigateToAmenity"
        result["value"] = "roofclubhouse"
        return result
    
    if command == "groundclubhouse":
        result["intent"] = "NavigateToAmenity"
        result["value"] = "groundclubhouse"
        return result
    
    # Entrance/Lobby
    if command == "entrance" or command == "lobby":
        result["intent"] = "NavigateToEntrance"
        result["value"] = "entrance"
        return result
    
    # Room navigation (The Oak, The Teak, etc.)
    room_names = ['theoak', 'theteak', 'thesycamore', 'thechestnut', 'theroof', 
                  'thebirch', 'thebeech', 'theelm', 'thepine', 'thecedar']
    if command in room_names:
        result["intent"] = "NavigateToRoom"
        result["value"] = command
        return result
    
    # Information requests
    if command == "rooms":
        result["intent"] = "ShowRooms"
        result["value"] = "rooms"
        return result
    
    if command == "amenities" or command == "clubhouse":
        result["intent"] = "ShowAmenities"
        result["value"] = "amenities"
        return result
    
    if command == "apartments":
        result["intent"] = "ShowApartments"
        result["value"] = "apartments"
        return result
    
    if command == "duplex":
        result["intent"] = "ShowDuplex"
        result["value"] = "duplex"
        return result
    
    if command == "floors":
        result["intent"] = "ShowFloorInfo"
        result["value"] = "floors"
        return result
    
    if command == "overview":
        result["intent"] = "ShowOverview"
        result["value"] = "overview"
        return result
    
    if command == "location":
        result["intent"] = "ShowLocation"
        result["value"] = "location"
        return result
    
    # Default: unknown command
    result["intent"] = "UnknownCommand"
    result["value"] = command
    return result

# Initialize Whisper model (using 'base' model for good balance of speed and accuracy)
# You can change to 'tiny', 'small', 'medium', or 'large' based on your needs
MODEL_SIZE = "base"
logger.info(f"Loading Faster Whisper model: {MODEL_SIZE}")

# Use CPU or GPU based on availability
# For GPU, install: pip install faster-whisper[gpu]
try:
    model = WhisperModel(MODEL_SIZE, device="cpu", compute_type="int8")
    logger.info(f"✅ Whisper model '{MODEL_SIZE}' loaded successfully on CPU")
except Exception as e:
    logger.error(f"Failed to load Whisper model: {e}")
    model = None


@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'model': MODEL_SIZE,
        'model_loaded': model is not None
    })


@app.route('/transcribe', methods=['GET'])
def transcribe_info():
    """Info endpoint showing example JSON responses"""
    examples = {
        "endpoint": "POST /transcribe",
        "description": "Send audio file to get command as JSON",
        "response_format": {
            "command": "string"
        },
        "examples": [
            {
                "input": "Take me to floor 28",
                "output": {"command": "floor|28"}
            },
            {
                "input": "Take me to roof clubhouse",
                "output": {"command": "roofclubhouse"}
            },
            {
                "input": "Take me to entrance",
                "output": {"command": "entrance"}
            },
            {
                "input": "Show me the clubhouse",
                "output": {"command": "clubhouse"}
            },
            {
                "input": "Go to kitchen",
                "output": {"command": "kitchen"}
            },
            {
                "input": "Show bedroom",
                "output": {"command": "bedroom"}
            },
            {
                "input": "Take me to balcony",
                "output": {"command": "balcony"}
            }
        ]
    }
    return jsonify(examples), 200


@app.route('/transcribe', methods=['POST'])
def transcribe_audio():
    """
    Transcribe audio and return simple JSON with command only (for Unreal Engine Pixel Streaming)
    """
    try:
        logger.info("Received transcription request (JSON command)")
        
        if model is None:
            return jsonify({"error": "Model not loaded"}), 500

        if 'audio' not in request.files:
            return jsonify({"error": "No audio file"}), 400

        audio_file = request.files['audio']
        
        if audio_file.filename == '':
            return jsonify({"error": "Empty audio file"}), 400

        with tempfile.NamedTemporaryFile(delete=False, suffix='.webm') as temp_audio:
            audio_file.save(temp_audio.name)
            temp_audio_path = temp_audio.name

        try:
            logger.info(f"Transcribing: {temp_audio_path}")
            
            segments, info = model.transcribe(
                temp_audio_path,
                beam_size=5,
                language="en",
                vad_filter=True,
                vad_parameters=dict(min_silence_duration_ms=500)
            )

            segments_list = list(segments)
            transcript = " ".join([segment.text for segment in segments_list]).strip()
            
            if not transcript:
                return jsonify({"error": "No speech detected"}), 400
            
            command = parse_command(transcript)
            logger.info(f"Transcript: {transcript}")
            logger.info(f"Command: {command}")

            # Return simple JSON with just the command
            return jsonify({"command": command}), 200

        finally:
            if os.path.exists(temp_audio_path):
                os.unlink(temp_audio_path)

    except Exception as e:
        logger.error(f"Error: {str(e)}")
        return jsonify({"error": str(e)}), 500


@app.route('/transcribe-full', methods=['POST'])
def transcribe_audio_full():
    """
    Transcribe audio and return both transcript and command (for chat interface)
    """
    try:
        logger.info("Received transcription request (full)")
        
        if model is None:
            logger.error("Whisper model not loaded")
            return jsonify({
                'success': False,
                'error': 'Whisper model not loaded'
            }), 500

        # Check if audio file is present
        if 'audio' not in request.files:
            logger.error("No audio file in request")
            return jsonify({
                'success': False,
                'error': 'No audio file provided'
            }), 400

        audio_file = request.files['audio']
        logger.info(f"Received audio file: {audio_file.filename}")
        
        if audio_file.filename == '':
            logger.error("Empty filename")
            return jsonify({
                'success': False,
                'error': 'Empty audio file'
            }), 400

        # Save the audio file temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix='.webm') as temp_audio:
            audio_file.save(temp_audio.name)
            temp_audio_path = temp_audio.name

        try:
            # Transcribe the audio
            logger.info(f"Transcribing audio file: {temp_audio_path}")
            logger.info(f"File size: {os.path.getsize(temp_audio_path)} bytes")
            
            segments, info = model.transcribe(
                temp_audio_path,
                beam_size=5,
                language="en",  # Change if you need other languages
                vad_filter=True,  # Voice Activity Detection to filter out silence
                vad_parameters=dict(min_silence_duration_ms=500)
            )

            # Collect all segments
            segments_list = list(segments)
            transcript = " ".join([segment.text for segment in segments_list]).strip()
            
            logger.info(f"Transcription completed. Segments: {len(segments_list)}")
            logger.info(f"Transcript: {transcript}")

            if not transcript:
                logger.warning("Empty transcript - no speech detected")
                return jsonify({
                    'success': False,
                    'error': 'No speech detected in audio. Please speak clearly and try again.'
                }), 400
            
            # Parse command for Unreal Engine
            command = parse_command(transcript)
            logger.info(f"Parsed command: {command}")
            
            # Return both transcript and command in JSON
            return jsonify({
                'success': True,
                'transcript': transcript,
                'command': command
            }), 200

        finally:
            # Clean up temporary file
            if os.path.exists(temp_audio_path):
                os.unlink(temp_audio_path)

    except Exception as e:
        logger.error(f"Error during transcription: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/text-to-speech', methods=['POST'])
def text_to_speech():
    """
    Convert text to speech using ElevenLabs API
    Accepts JSON with 'text' field
    Returns audio stream
    """
    try:
        data = request.get_json()
        
        if not data or 'text' not in data:
            return jsonify({
                'success': False,
                'error': 'No text provided'
            }), 400

        text = data['text']
        
        if not text.strip():
            return jsonify({
                'success': False,
                'error': 'Empty text'
            }), 400

        logger.info(f"Converting text to speech: {text[:50]}...")

        # Call ElevenLabs API
        url = f"https://api.elevenlabs.io/v1/text-to-speech/{ELEVENLABS_VOICE_ID}"
        
        headers = {
            "Accept": "audio/mpeg",
            "Content-Type": "application/json",
            "xi-api-key": ELEVENLABS_API_KEY
        }
        
        payload = {
            "text": text,
            "model_id": "eleven_turbo_v2_5",
            "voice_settings": {
                "stability": 0.5,
                "similarity_boost": 0.75,
                "style": 0.0,
                "use_speaker_boost": True
            }
        }
        
        response = requests.post(url, json=payload, headers=headers)
        
        if response.status_code == 200:
            logger.info("Text-to-speech conversion successful")
            return Response(response.content, mimetype="audio/mpeg")
        else:
            logger.error(f"ElevenLabs API error: {response.status_code} - {response.text}")
            return jsonify({
                'success': False,
                'error': f'ElevenLabs API error: {response.status_code}'
            }), 500

    except Exception as e:
        logger.error(f"Error during text-to-speech: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


if __name__ == '__main__':
    # Run the server
    port = int(os.environ.get('PORT', 5000))
    logger.info(f"Starting Whisper server on port {port}")
    app.run(host='0.0.0.0', port=port, debug=False)
