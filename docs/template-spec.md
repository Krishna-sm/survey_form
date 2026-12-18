# Form Template Specification

## Example Template JSON ("11 AM Meeting Prep")

```json
{
  "id": "tpl-meeting-11am",
  "title": "11 AM Meeting Prep",
  "description": "Checklist triggered before the 11:00 AM meeting",
  "alarmTime": "10:45",
  "days": ["MON", "TUE", "WED", "THU", "FRI"],
  "isEnabled": true,
  "snoozeMinutes": 5,
  "fields": [
    {
      "id": "f1",
      "label": "Pitch",
      "fieldType": "checkbox",
      "isRequired": true,
      "sortOrder": 1
    },
    {
      "id": "f2",
      "label": "Pen",
      "fieldType": "checkbox",
      "isRequired": true,
      "sortOrder": 2
    },
    {
      "id": "f3",
      "label": "Laptop",
      "fieldType": "checkbox",
      "isRequired": true,
      "sortOrder": 3
    },
    {
      "id": "f4",
      "label": "Notepad",
      "fieldType": "checkbox",
      "isRequired": true,
      "sortOrder": 4
    }
  ]
}
```

## Alarm Lifecycle

1. **Schedule:** User saves a template with `alarmTime` and `days` (no login required).
2. **Trigger:** At the scheduled local time, Tauri opens the popup form window showing the template items (`Pitch`, `Pen`, `Laptop`, `Notepad`).
3. **Record:** User checks off items and submits (`COMPLETED`) or delays (`SNOOZED`), writing a record row to SQLite.
