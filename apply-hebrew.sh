#!/bin/bash

# =========================================================================
# OpenClaw Gateway Hebrew UI Patcher
# =========================================================================
# This script searches for the OpenClaw static HTML files on the server
# and injects the hebrew-translator.js script to automatically translate
# the UI without modifying core logic.
# =========================================================================

echo "=========================================="
echo "🇮🇱 OpenClaw Gateway - Hebrew UI Installer 🇮🇱"
echo "=========================================="

SCRIPT_DIR="$(dirname "$(readlink -f "$0")")"
TRANSLATOR_FILE="$SCRIPT_DIR/hebrew-translator.js"

if [ ! -f "$TRANSLATOR_FILE" ]; then
    echo "❌ Error: Cannot find hebrew-translator.js in $SCRIPT_DIR"
    exit 1
fi

echo "🔍 Searching for OpenClaw UI installation (index.html)..."

# Look for common installation paths first instead of scanning the whole server
COMMON_PATHS=(
    "/usr/lib/node_modules/openclaw/dist/control-ui/index.html"
    "/usr/local/lib/node_modules/openclaw/dist/control-ui/index.html"
    "/opt/openclaw/dist/control-ui/index.html"
    "/var/www/openclaw/index.html"
    "$HOME/.openclaw/canvas/index.html"
)

POSSIBLE_PATHS=""
for p in "${COMMON_PATHS[@]}"; do
    if [ -f "$p" ]; then
        POSSIBLE_PATHS="$p"
        break
    fi
done

if [ -z "$POSSIBLE_PATHS" ]; then
    echo "⚠️  Could not automatically find OpenClaw index.html containing 'openclaw' in the path."
    echo "Please provide the absolute path to the directory containing the Gateway's index.html:"
    read -p "Path: " TARGET_DIR
    TARGET_HTML="$TARGET_DIR/index.html"
else
    # Take the first matched path (assuming there's one main gateway)
    TARGET_HTML=$(echo "$POSSIBLE_PATHS" | head -n 1)
    TARGET_DIR=$(dirname "$TARGET_HTML")
    echo "✅ Found Gateway UI at: $TARGET_DIR"
fi

if [ ! -f "$TARGET_HTML" ]; then
    echo "❌ Error: Cannot find index.html at $TARGET_HTML"
    exit 1
fi

echo "📂 Copying hebrew-translator.js to $TARGET_DIR..."
cp "$TRANSLATOR_FILE" "$TARGET_DIR/"

echo "💉 Injecting translation script into index.html..."

# Check if already injected
if grep -q "hebrew-translator.js" "$TARGET_HTML"; then
    echo "ℹ️  Script is already injected in $TARGET_HTML. Skipping injection."
else
    # Create backup just in case
    cp "$TARGET_HTML" "${TARGET_HTML}.bak.hebrew"
    
    # Inject just before the closing </body> tag
    # Using sed to insert the script tag
    sed -i 's/<\/body>/  <script src="\/hebrew-translator.js"><\/script>\n<\/body>/i' "$TARGET_HTML"
    echo "✅ Injection complete!"
fi

echo "=========================================="
echo "🎉 Installation Successful!"
echo "Refresh the OpenClaw Gateway in your browser."
echo ""
echo "Note: If OpenClaw updates and overwrites the UI files,"
echo "simply run this script (./apply-hebrew.sh) again."
echo "=========================================="
