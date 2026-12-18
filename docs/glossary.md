# UI Copy Glossary

End-user UI labels across **Daily Survey** must use plain, human language and never expose internal developer or domain terminology.

## Avoided Words

`scripts/avoid-word.js` reads this table directly to validate user-facing labels across UI components.

| Avoid     | Preferred Alternative | Context                                          |
| --------- | --------------------- | ------------------------------------------------ |
| template  | Alarm                 | Use "Add Alarm", "Edit Alarm", "Create an alarm" |
| templates | Alarms                | Use "Alarms" for the main alarm list             |
| todo      | Checklist item        | Use "Checklist item" or "Add item"               |
| todos     | Checklist             | Use "Checklist" or "Checklist items"             |
| popup     | Alarm / omit          | Use "Test alarm" instead of "Test alarm popup"   |
| modal     | Dialog / omit         | Describe the action ("Add Alarm", "Edit Alarm")  |
| dialog    | Alarm / omit          | Describe the screen or action directly           |
| payload   | Data / omit           | Internal IPC/API term only                       |
| schema    | Rules / omit          | Internal data model term only                    |

## Standard UI Labels

| Surface                    | Approved Copy                                                                           |
| -------------------------- | --------------------------------------------------------------------------------------- |
| Main view heading          | `Alarms`                                                                                |
| Empty alarms heading & CTA | `No alarms yet`, `Create an alarm to show your daily checklist on schedule.`, `Add New` |
| Row tooltip action         | `Test alarm`                                                                            |
| Dialog titles              | `Add Alarm`, `Edit Alarm`                                                               |
| Form field labels          | `Alarm Time`, `Repeat`, `Snooze Duration`, `Checklist`                                  |
| Checklist input            | `Add item` (`aria-label="Checklist item"`), `Add`                                       |
| Form actions               | `Delete`, `Cancel`, `Save`                                                              |
| Alarm alert window         | `Snooze {n} Min`, `Complete`                                                            |
| Empty alert checklist      | `No checklist items`, `Use Snooze or slide Complete to dismiss this alarm.`             |
