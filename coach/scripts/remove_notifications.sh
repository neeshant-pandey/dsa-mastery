#!/bin/bash
# Remove all DSA Practice Notification tasks from Windows Task Scheduler

echo "Removing DSA Practice Notification tasks..."

for HOUR in 09 11 13 15 17 19 21; do
    TASK_NAME="DSA_Reminder_${HOUR}00"
    powershell.exe -Command "Unregister-ScheduledTask -TaskName '$TASK_NAME' -Confirm:\$false -ErrorAction SilentlyContinue" 2>/dev/null
    echo "Removed: $TASK_NAME"
done

# Remove batch file
WIN_USER=$(powershell.exe -Command '[System.Environment]::UserName' | tr -d '\r')
rm -f "/mnt/c/Users/$WIN_USER/dsa_reminder.bat" 2>/dev/null

echo ""
echo "All DSA notification tasks removed."
