#!/bin/bash
# Setup DSA Practice Notifications for WSL
# Uses Windows Task Scheduler for reliable notifications

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REMINDER_SCRIPT="$SCRIPT_DIR/dsa_reminder.sh"
WSL_PATH=$(wslpath -w "$REMINDER_SCRIPT")

echo "Setting up DSA Practice Notifications for WSL..."
echo ""

# Make reminder script executable
chmod +x "$REMINDER_SCRIPT"

# Test notification first
echo "Testing Windows notification..."
"$REMINDER_SCRIPT"
echo ""

# Get Windows username
WIN_USER=$(powershell.exe -Command '[System.Environment]::UserName' | tr -d '\r')

echo "Creating Windows Task Scheduler tasks..."
echo "This will create tasks that run every 2 hours from 9am-9pm"
echo ""

# Create a batch file in Windows that WSL can call
BATCH_PATH="/mnt/c/Users/$WIN_USER/dsa_reminder.bat"
cat > "$BATCH_PATH" << 'EOFBAT'
@echo off
wsl.exe -e /home/neesh/all_projects/dsa_ai_trainer/scripts/dsa_reminder.sh
EOFBAT

WIN_BATCH_PATH="C:\\Users\\$WIN_USER\\dsa_reminder.bat"

# Create scheduled tasks for each time slot (9, 11, 13, 15, 17, 19, 21)
for HOUR in 09 11 13 15 17 19 21; do
    TASK_NAME="DSA_Reminder_${HOUR}00"

    powershell.exe -Command "
    \$action = New-ScheduledTaskAction -Execute '$WIN_BATCH_PATH'
    \$trigger = New-ScheduledTaskTrigger -Daily -At ${HOUR}:00
    \$settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries

    # Remove existing task if exists
    Unregister-ScheduledTask -TaskName '$TASK_NAME' -Confirm:\$false -ErrorAction SilentlyContinue

    # Create new task
    Register-ScheduledTask -TaskName '$TASK_NAME' -Action \$action -Trigger \$trigger -Settings \$settings -Description 'DSA Practice Reminder' | Out-Null
    Write-Host 'Created task: $TASK_NAME (${HOUR}:00)'
    " 2>/dev/null
done

echo ""
echo "=========================================="
echo "Setup complete!"
echo "=========================================="
echo ""
echo "Notifications will appear at: 9am, 11am, 1pm, 3pm, 5pm, 7pm, 9pm"
echo ""
echo "To test notification now:"
echo "  $REMINDER_SCRIPT"
echo ""
echo "To view tasks in Windows:"
echo "  Open Task Scheduler -> Look for DSA_Reminder_* tasks"
echo ""
echo "To remove all notifications:"
echo "  ./scripts/remove_notifications.sh"
