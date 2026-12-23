diesel::table! {
    alarm_templates (id) {
        id -> Text,
        alarm_time -> Text,
        snooze_minutes -> Nullable<Integer>,
        is_enabled -> Bool,
        weekdays_json -> Text,
        todos_json -> Text,
        created_at -> Text,
        updated_at -> Text,
    }
}

diesel::table! {
    schedule_response (id) {
        id -> Text,
        template_id -> Text,
        scheduled_for -> Text,
        checked_items_json -> Text,
        status -> Text,
        completed_at -> Text,
        note -> Nullable<Text>,
    }
}

diesel::table! {
    snooze (id) {
        id -> Text,
        template_id -> Text,
        snooze_minutes -> Integer,
        snooze_until -> Text,
        created_at -> Text,
        resolved_at -> Nullable<Text>,
    }
}

diesel::table! {
    app_settings (id) {
        id -> Text,
        theme -> Text,
        notifications_enabled -> Bool,
        default_snooze_minutes -> Nullable<Integer>,
        default_notes_json -> Text,
        updated_at -> Text,
    }
}

diesel::table! {
    daily_logs (log_date) {
        log_date -> Date,
        items_json -> Text,
        summary -> Text,
        created_at -> TimestamptzSqlite,
        updated_at -> TimestamptzSqlite,
    }
}

diesel::joinable!(schedule_response -> alarm_templates (template_id));
diesel::joinable!(snooze -> alarm_templates (template_id));

diesel::allow_tables_to_appear_in_same_query!(
    alarm_templates,
    app_settings,
    daily_logs,
    schedule_response,
    snooze,
);
