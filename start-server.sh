#!/bin/bash

echo "========================================"
echo "  SKYVEN Voice Assistant Server"
echo "========================================"
echo ""

# Check for Python
if command -v python3 &> /dev/null; then
    echo "[OK] Python 3 found! Starting server..."
    echo ""
    echo "Server URL: http://localhost:8000"
    echo ""
    echo "Opening browser..."
    sleep 2
    
    # Try to open browser
    if command -v xdg-open &> /dev/null; then
        xdg-open http://localhost:8000/showcase.html &
    elif command -v open &> /dev/null; then
        open http://localhost:8000/showcase.html &
    fi
    
    echo ""
    echo "Server is running. Press Ctrl+C to stop."
    echo ""
    python3 -m http.server 8000
    exit 0
fi

# Check for Python 2
if command -v python &> /dev/null; then
    echo "[OK] Python found! Starting server..."
    echo ""
    echo "Server URL: http://localhost:8000"
    echo ""
    echo "Opening browser..."
    sleep 2
    
    # Try to open browser
    if command -v xdg-open &> /dev/null; then
        xdg-open http://localhost:8000/showcase.html &
    elif command -v open &> /dev/null; then
        open http://localhost:8000/showcase.html &
    fi
    
    echo ""
    echo "Server is running. Press Ctrl+C to stop."
    echo ""
    python -m SimpleHTTPServer 8000
    exit 0
fi

# Check for Node.js
if command -v node &> /dev/null; then
    echo "[OK] Node.js found! Starting server..."
    echo ""
    echo "Server URL: http://localhost:8000"
    echo ""
    echo "Opening browser..."
    sleep 2
    
    # Try to open browser
    if command -v xdg-open &> /dev/null; then
        xdg-open http://localhost:8000/showcase.html &
    elif command -v open &> /dev/null; then
        open http://localhost:8000/showcase.html &
    fi
    
    echo ""
    echo "Server is running. Press Ctrl+C to stop."
    echo ""
    npx http-server -p 8000
    exit 0
fi

# Check for PHP
if command -v php &> /dev/null; then
    echo "[OK] PHP found! Starting server..."
    echo ""
    echo "Server URL: http://localhost:8000"
    echo ""
    echo "Opening browser..."
    sleep 2
    
    # Try to open browser
    if command -v xdg-open &> /dev/null; then
        xdg-open http://localhost:8000/showcase.html &
    elif command -v open &> /dev/null; then
        open http://localhost:8000/showcase.html &
    fi
    
    echo ""
    echo "Server is running. Press Ctrl+C to stop."
    echo ""
    php -S localhost:8000
    exit 0
fi

# No server found
echo "[ERROR] No web server software found!"
echo ""
echo "You need to install ONE of the following:"
echo ""
echo "1. Python (Easiest):"
echo "   Mac: brew install python3"
echo "   Ubuntu/Debian: sudo apt-get install python3"
echo ""
echo "2. Node.js:"
echo "   Download from: https://nodejs.org/"
echo ""
echo "3. PHP:"
echo "   Mac: brew install php"
echo "   Ubuntu/Debian: sudo apt-get install php"
echo ""
echo "OR simply double-click showcase.html to open it directly!"
echo ""
