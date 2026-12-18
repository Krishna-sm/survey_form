diesel::table! {
    alarm_templates (id) {
        id -> Text,
        alarm_time -> Text,
        snooze_minutes -> Integer,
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

diesel::joinable!(schedule_response -> alarm_templates (template_id));
diesel::joinable!(snooze -> alarm_templates (template_id));

diesel::allow_tables_to_appear_in_same_query!(alarm_templates, schedule_response, snooze,);
