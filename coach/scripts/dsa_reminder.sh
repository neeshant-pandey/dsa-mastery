#!/bin/bash
# DSA Practice Reminder Script for WSL -> Windows Notifications

STATE_FILE="/home/neesh/all_projects/dsa_ai_trainer/state.json"

# Read streak from state.json
if [ -f "$STATE_FILE" ]; then
    STREAK=$(python3 -c "import json; print(json.load(open('$STATE_FILE'))['streak_count'])" 2>/dev/null || echo "0")
    LAST_DATE=$(python3 -c "import json; print(json.load(open('$STATE_FILE'))['last_session_date'] or 'Never')" 2>/dev/null || echo "Never")
else
    STREAK="0"
    LAST_DATE="Never"
fi

# Motivational messages + Bhagavad Gita Shlokas
MESSAGES=(
    # Regular motivation
    "Time to level up your DSA skills!"
    "Your future self will thank you for practicing now."
    "Consistency beats intensity."
    "Every problem solved is a step toward mastery."
    "The best time to practice is now."

    # Bhagavad Gita Shlokas (10 core verses)
    "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन - Focus on effort, not results (2.47)"
    "योगः कर्मसु कौशलम् - Yoga is skill in action (2.50)"
    "उद्धरेदात्मनात्मानं नात्मानमवसादयेत् - Elevate yourself by your own effort (6.5)"
    "नहि कश्चित्क्षणमपि जातु तिष्ठत्यकर्मकृत् - No one can remain without action (3.5)"
    "श्रद्धावान् लभते ज्ञानम् - The faithful attain knowledge (4.39)"
    "युक्ताहारविहारस्य युक्तचेष्टस्य कर्मसु - Balance in all actions brings success (6.17)"
    "मन एव मनुष्याणां कारणं बन्धमोक्षयोः - Mind is cause of bondage and liberation (6.5)"
    "अभ्यासेन तु कौन्तेय वैराग्येण च गृह्यते - Through practice and detachment, master the mind (6.35)"
    "न हि ज्ञानेन सदृशं पवित्रमिह विद्यते - Nothing purifies like knowledge (4.38)"
    "सर्वारम्भा हि दोषेण धूमेनाग्निरिवावृताः - All endeavors have imperfections, persist anyway (18.48)"
)

# Random message
RANDOM_MSG=${MESSAGES[$RANDOM % ${#MESSAGES[@]}]}

# Send Windows notification using PowerShell
powershell.exe -Command "
Add-Type -AssemblyName System.Windows.Forms
\$balloon = New-Object System.Windows.Forms.NotifyIcon
\$balloon.Icon = [System.Drawing.SystemIcons]::Information
\$balloon.BalloonTipIcon = 'Info'
\$balloon.BalloonTipTitle = 'DSA Practice Time'
\$balloon.BalloonTipText = '$RANDOM_MSG - Streak: $STREAK days'
\$balloon.Visible = \$true
\$balloon.ShowBalloonTip(10000)
Start-Sleep -Seconds 2
\$balloon.Dispose()
" 2>/dev/null

exit 0
