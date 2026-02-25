/**
 * OpenClaw Gateway Dynamic Hebrew Translator
 * 
 * This script runs passively in the browser as a MutationObserver.
 * It detects English strings and replaces them with Hebrew equivalents
 * on the fly, without breaking the underlying React/Vue component state.
 */

(function () {
    // Prevent multiple injections
    if (window._openclawHebrewTranslatorActive) return;
    window._openclawHebrewTranslatorActive = true;

    // --- Dictionary (Context-Aware) ---
    // Keys are exact English strings (case-sensitive by default, but we can handle variations).
    // Try to match the exact text nodes present in the UI.
    const DICTIONARY = {
        // Common
        "Version": "גרסה",
        "Health": "בריאות",
        "OK": "תקין",
        "Offline": "לא מקוון",
        "Connect": "התחבר",
        "Refresh": "רענן",
        "Enabled": "פעיל",
        "Disabled": "מושבת",
        "N/A": "לא זמין",
        "Docs": "מסמכים",
        "Resources": "משאבים",

        // Nav
        "Chat": "צור קשר",
        "Control": "בקרת מערכת",
        "Agent": "סוכן חכם",
        "Settings": "הגדרות",
        "Expand Sidebar": "הרחב תפריט צד",
        "Collapse Sidebar": "צמצם תפריט צד",

        // Tabs
        "Agents": "סוכנים",
        "Overview": "סקירה כללית",
        "Channels": "ערוצים",
        "Instances": "מופעים",
        "Sessions": "שיחות",
        "Usage": "שימוש",
        "Cron": "משימות מתוזמנות",
        "Skills": "מיומנויות",
        "Nodes": "צמתים",
        "Config": "הגדרות",
        "Debug": "ניפוי באגים",
        "Logs": "יומני מערכת",

        // Subtitles
        "Manage agent workspaces, tools, and identities.": "נהל סביבות עבודה, כלים וזהויות של סוכנים.",
        "Gateway status, entrypoints, and quick health reads.": "סטטוס Gateway, נקודות כניסה ומדדי בריאות מהירים.",
        "Manage channels and settings.": "נהל ערוצים והגדרות.",
        "Online signals from connected clients and nodes.": "איתותים מקוונים מלקוחות וצמתים מחוברים.",
        "Inspect active sessions and adjust defaults per session.": "בדוק שיחות פעילות והתאם ברירות מחדל לכל שיחה.",
        "Monitor API usage and costs.": "מעקב אחר שימוש בממשק API ועלויות.",
        "Schedule wakeups and recurring agent runs.": "תזמן התעוררויות והפעלות סוכנים חוזרות.",
        "Manage skill availability and API key injection.": "נהל זמינות מיומנויות והזרקת מפתחות API.",
        "Paired devices, capabilities, and command exposure.": "מכשירים מותאמים, יכולות וחשיפת פקודות.",
        "Direct gateway chat session for quick intervention.": "שיחת צ'אט ישירה עם ה-Gateway להתערבות מהירה.",
        "Safely edit ~/.openclaw/openclaw.json.": "ערוך בבטחה את ~/.openclaw/openclaw.json.",
        "Gateway snapshot, events, and manual RPC calls.": "תמונת מצב של ה-Gateway, אירועים וקריאות RPC ידניות.",
        "Live tail of gateway file logs.": "מעקב חי אחר יומני הקבצים של ה-Gateway.",

        // Overview
        "Gateway Access": "גישה ל-Gateway",
        "Where the dashboard connects and how it authenticates.": "היכן לוח הבקרה מתחבר וכיצד הוא מאומת.",
        "WebSocket URL": "כתובת WebSocket URL",
        "Gateway Token": "אסימון Gateway",
        "Password (Not stored)": "סיסמה (לא נשמרת)",
        "Default Session Key": "מפתח שיחה ברירת מחדל",
        "Language": "שפה",
        "Click connect to apply connection changes.": "לחץ על 'התחבר' כדי להחיל את שינויי החיבור.",
        "Authenticated via trusted proxy.": "מאומת באמצעות פרוקסי מהימן.",

        "Snapshot": "תמונת מצב",
        "Latest gateway handshake info.": "מידע אחרון של לחיצת היד של ה-Gateway.",
        "Status": "סטטוס",
        "Uptime": "זמן פעולה",
        "Tick Interval": "מרווח תקתוק (Tick)",
        "Last Channels Refresh": "רענון ערוצים אחרון",
        "Use Channels to link WhatsApp, Telegram, Discord, Signal, or iMessage.": "השתמש בערוצים כדי לקשר WhatsApp, טלגרם, Discord, סיגנל או iMessage.",

        "Online signals in the last 5 minutes.": "איתותים מקוונים ב-5 הדקות האחרונות.",
        "Recent session keys tracked by the gateway.": "מפתחות שיחה אחרונים שאותרו על ידי ה-Gateway.",

        "Notes": "הערות",
        "Quick reminders for remote control setup.": "תזכורות מהירות להגדרת שליטה מרחוק.",
        "Tailscale serve": "שירות Tailscale",
        "Serve mode is preferred to keep the gateway on loopback with tailnet auth.": "מצב Serve מועדף כדי להשאיר את ה-Gateway סגור ולהסתמך על אימות tailnet.",
        "Session cleanup": "ניקוי שיחות",
        "Use /new or sessions.patch to reset context.": "השתמש ב- /new או ב- sessions.patch כדי לאפס את ההקשר.",
        "Cron reminders": "תזכורות תזמון משימות (Cron)",
        "Use isolated sessions for recurring runs.": "השתמש בשיחות מבודדות עבור ריצות חוזרות.",

        "This gateway requires authentication. Add a token or password and click Connect.": "Gateway זה דורש אימות. הוסף אסימון או סיסמה ולחץ על 'התחבר'.",

        "This device requires pairing approval from the gateway host.": "מכשיר זה דורש אישור צימוד ממארח ה-Gateway.",
        "On mobile? Run openclaw dashboard --no-open from desktop to copy the full URL (including #token=...).": "בנייד? הרץ 'openclaw dashboard --no-open' מהמחשב השולחני כדי להעתיק את הכתובת המלאה (כולל #token=...).",

        // Chat
        "Disconnected from Gateway.": "מנותק מה-Gateway.",
        "Refresh Chat Data": "רענן נתוני צ'אט",
        "Toggle assistant thinking/work output": "החלף תצוגת חשיבה/ביצוע של העוזר",
        "Toggle Focus Mode (Hides sidebar + page header)": "הפעל מצב מיקוד (מסתיר תפריט צד וכותרת הדף)",
        "Disabled during onboarding": "מושבת במהלך היכרות ראשונית",

        "English": "אנגלית",
        "简体中文 (Simplified Chinese)": "סינית מפושטת",
        "繁體中文 (Traditional Chinese)": "סינית מסורתית",
        "Português (Brazilian Portuguese)": "פורטוגזית",
    };

    /**
     * Translates a text string if it exists in the dictionary.
     * Uses fuzzy matching for leading/trailing whitespaces.
     */
    function translateText(text) {
        if (!text || typeof text !== 'string') return text;

        const trimmedText = text.trim();
        if (trimmedText === '') return text;

        // Exact match
        if (DICTIONARY[trimmedText]) {
            return text.replace(trimmedText, DICTIONARY[trimmedText]);
        }

        // Case-insensitive fallback lookup (optional, can be heavier)
        // For performance, we stick to exact matches mostly, but you can expand this.

        return text;
    }

    /**
     * Recursively translates text nodes within an element.
     */
    function translateElement(element) {
        // Skip script and style tags, or elements we've already marked
        if (element.tagName === 'SCRIPT' || element.tagName === 'STYLE' || element.hasAttribute?.('data-translated')) {
            return;
        }

        // Process child nodes
        element.childNodes.forEach(node => {
            if (node.nodeType === Node.TEXT_NODE) {
                const originalText = node.nodeValue;
                const translatedText = translateText(originalText);
                if (originalText !== translatedText) {
                    node.nodeValue = translatedText;
                    // Note: We don't mark text nodes. We could mark the parent, but
                    // React might replace text nodes directly.
                }
            } else if (node.nodeType === Node.ELEMENT_NODE) {
                // Determine if we should translate placeholder/title attributes
                if (node.tagName === 'INPUT' || node.tagName === 'TEXTAREA') {
                    if (node.placeholder) {
                        const translatedPlaceholder = translateText(node.placeholder);
                        if (translatedPlaceholder !== node.placeholder) {
                            node.placeholder = translatedPlaceholder;
                        }
                    }
                }
                if (node.title) {
                    const translatedTitle = translateText(node.title);
                    if (translatedTitle !== node.title) {
                        node.title = translatedTitle;
                    }
                }

                translateElement(node);
            }
        });

        // Optional: Mark element as translated to avoid redundant processing,
        // but be careful as React might minimally update text inside the element.
        // if (element.setAttribute) {
        //    element.setAttribute('data-translated', 'true');
        // }
    }

    // --- RTL Support ---
    function applyRTL() {
        document.documentElement.dir = 'rtl';
        document.documentElement.lang = 'he';

        // Inject some basic RTL CSS fixes if needed (e.g., flipping margins)
        const style = document.createElement('style');
        style.id = 'openclaw-rtl-fixes';
        style.textContent = `
            /* Add any specific CSS overrides here to fix layout issues caused by RTL */
            /* e.g., mapping margin-left to margin-right */
            .ml-1, .ml-2, .ml-3, .ml-4 { margin-left: 0 !important; }
            /* This is highly dependent on the UI framework used (Tailwind, etc.) */
            /* We start without aggressive overrides and add them if layout breaks. */
        `;
        if (!document.getElementById('openclaw-rtl-fixes')) {
            document.head.appendChild(style);
        }
    }

    // --- Observer ---
    const observer = new MutationObserver((mutations) => {
        let shouldTranslate = false;

        mutations.forEach(mutation => {
            if (mutation.type === 'childList') {
                mutation.addedNodes.forEach(node => {
                    if (node.nodeType === Node.ELEMENT_NODE) {
                        translateElement(node);
                    } else if (node.nodeType === Node.TEXT_NODE) {
                        const originalText = node.nodeValue;
                        const translatedText = translateText(originalText);
                        if (originalText !== translatedText) {
                            node.nodeValue = translatedText;
                        }
                    }
                });
            } else if (mutation.type === 'characterData') {
                // Handle direct text node changes (React often does this)
                const originalText = mutation.target.nodeValue;
                const translatedText = translateText(originalText);
                if (originalText !== translatedText) {
                    mutation.target.nodeValue = translatedText;
                }
            }
        });
    });

    const observerConfig = {
        childList: true,
        subtree: true,
        characterData: true
    };

    function startObserver() {
        observer.observe(document.body, observerConfig);
    }

    // --- Initialization ---
    function init() {
        console.log("🚀 OpenClaw Hebrew Translator initializing...");
        applyRTL();
        translateElement(document.body);
        startObserver();
    }

    // Run when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
