#!/bin/bash

echo "================================================"
echo "Starting Faster Whisper Server"
echo "================================================"
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "ERROR: Python 3 is not installed"
    echo "Please install Python 3.8 or higher"
    exit 1
fi

echo "Python found!"
echo ""

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
    echo "Virtual environment created!"
    echo ""
fi

# Activate virtual environment
echo "Activating virtual environment..."
source venv/bin/activate

# Install requirements
echo ""
echo "Installing/updating dependencies..."
pip install -r requirements.txt

# Start the server
echo ""
echo "================================================"
echo "Starting Whisper Server on http://localhost:5000"
echo "================================================"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

python3 whisper_server.py
