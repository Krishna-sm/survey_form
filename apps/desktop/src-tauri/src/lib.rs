mod commands;
mod db;
mod scheduler;

use chrono::{Duration as ChronoDuration, Local};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex};
use tauri::menu::{Menu, PredefinedMenuItem, Submenu};
use tauri::{AppHandle, Manager, RunEvent, State, WebviewUrl, WebviewWindowBuilder, WindowEvent};

use db::models::{AlarmTodoDto, CreateScheduleResponseInput, CreateSnoozeInput};
use db::{DbState, init_connection, repository};

const ALARM_POPUP_LABEL: &str = "alarm-popup";
const ALARM_PREVIEW_LABEL: &str = "alarm-preview";

struct AlarmPopupLock {
    allow_close: Arc<AtomicBool>,
    create_lock: Mutex<()>,
}

fn focus_existing_window(app: &AppHandle) {
    if let Some(popup) = app.get_webview_window(ALARM_POPUP_LABEL) {
        let _ = popup.unminimize();
        let _ = popup.show();
        let _ = popup.set_focus();
    } else if let Some(preview) = app.get_webview_window(ALARM_PREVIEW_LABEL) {
        let _ = preview.unminimize();
        let _ = preview.show();
        let _ = preview.set_focus();
    } else if let Some(main_win) = app.get_webview_window("main") {
        let _ = main_win.unminimize();
        let _ = main_win.show();
        let _ = main_win.set_focus();
    }
}

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

pub fn show_alert_window(
    app: &AppHandle,
    template_id: String,
    time_label: String,
    scheduled_for: Option<String>,
    hide_main: bool,
) -> Result<(), String> {
    let lock = app.state::<AlarmPopupLock>();
    let _create_guard = lock
        .create_lock
        .lock()
        .map_err(|_| "Alarm popup creation lock poisoned".to_string())?;

    if hide_main {
        if let Some(main_win) = app.get_webview_window("main") {
            let _ = main_win.hide();
        }
    }

    let is_preview = scheduled_for.as_deref().filter(|s| !s.is_empty()).is_none();

    if is_preview {
        // Never allow opening a preview window to steal focus from an active alarm.
        if let Some(existing_alert) = app.get_webview_window(ALARM_POPUP_LABEL) {
            let _ = existing_alert.unminimize();
            let _ = existing_alert.show();
            let _ = existing_alert.set_focus();
            return Ok(());
        }
        // Replace any previously open preview so clicking another alarm's bell updates it.
        if let Some(existing_preview) = app.get_webview_window(ALARM_PREVIEW_LABEL) {
            let _ = existing_preview.close();
        }
    } else {
        // Real alarms always take precedence over any open preview window.
        if let Some(existing_preview) = app.get_webview_window(ALARM_PREVIEW_LABEL) {
            let _ = existing_preview.close();
        }
        if let Some(existing) = app.get_webview_window(ALARM_POPUP_LABEL) {
            let _ = existing.unminimize();
            let _ = existing.show();
            let _ = existing.set_focus();
            return Ok(());
        }
        lock.allow_close.store(false, Ordering::SeqCst);
    }

    let label = if is_preview {
        ALARM_PREVIEW_LABEL
    } else {
        ALARM_POPUP_LABEL
    };
    let route = match scheduled_for.as_deref().filter(|s| !s.is_empty()) {
        Some(slot) => format!("index.html?window=popup&id={template_id}&scheduledFor={slot}"),
        None => format!("index.html?window=popup&id={template_id}"),
    };

    let popup = WebviewWindowBuilder::new(app, label, WebviewUrl::App(route.into()))
        .title(format!("Daily Survey — {time_label}"))
        .inner_size(640.0, 640.0)
        .resizable(false)
        .maximizable(false)
        .minimizable(false)
        .closable(is_preview)
        .fullscreen(false)
        .always_on_top(true)
        .center()
        .build()
        .map_err(|err| err.to_string())?;

    if !is_preview {
        let allow_close = lock.allow_close.clone();
        popup.on_window_event(move |event| {
            if let WindowEvent::CloseRequested { api, .. } = event {
                if !allow_close.load(Ordering::SeqCst) {
                    api.prevent_close();
                }
            }
        });
    }

    Ok(())
}

#[tauri::command]
fn open_alarm_popup(
    app: AppHandle,
    template_id: String,
    time_label: String,
    scheduled_for: Option<String>,
) -> Result<(), String> {
    show_alert_window(&app, template_id, time_label, scheduled_for, false)
}

#[tauri::command]
fn dismiss_alarm_popup(
    app: AppHandle,
    window: tauri::WebviewWindow,
    db: State<'_, DbState>,
    lock: State<'_, AlarmPopupLock>,
    action: String,
    template_id: String,
    scheduled_for: Option<String>,
    checked_items: Option<Vec<AlarmTodoDto>>,
    note: Option<String>,
) -> Result<(), String> {
    let is_preview_window = window.label() == ALARM_PREVIEW_LABEL;

    if let Some(slot) = scheduled_for.as_deref().filter(|s| !s.is_empty()) {
        let mut conn =
            db.0.lock()
                .map_err(|_| "Database connection lock poisoned".to_string())?;

        match action.as_str() {
            "complete" => {
                let effective_slot = if is_preview_window {
                    use chrono::Datelike;
                    let template = repository::get_alarm_template(&mut conn, &template_id)?
                        .ok_or_else(|| "Alarm template not found".to_string())?;
                    let now_local = Local::now().naive_local();
                    if !template.is_enabled
                        || !scheduler::matches_weekday(&template.weekdays, now_local.weekday())
                    {
                        return Err("Alarm is not active for today".to_string());
                    }
                    scheduler::slot_key(now_local, &template.alarm_time)
                } else {
                    slot.to_string()
                };
                repository::create_schedule_response(
                    &mut conn,
                    CreateScheduleResponseInput {
                        template_id: template_id.clone(),
                        scheduled_for: effective_slot,
                        checked_items: checked_items.unwrap_or_default(),
                        status: Some("completed".to_string()),
                        note,
                    },
                )?;
                let _ = repository::resolve_active_snoozes_for_template(&mut conn, &template_id)?;
            }
            "snooze" if !is_preview_window => {
                let template = repository::get_alarm_template(&mut conn, &template_id)?
                    .ok_or_else(|| "Alarm template not found".to_string())?;
                let snooze_minutes = template
                    .snooze_minutes
                    .ok_or_else(|| "Snooze is disabled for this alarm".to_string())?;
                let _ = repository::resolve_active_snoozes_for_template(&mut conn, &template_id)?;
                let created = repository::create_snooze(
                    &mut conn,
                    CreateSnoozeInput {
                        template_id: template.id,
                        snooze_minutes,
                    },
                )?;
                let settings = repository::get_app_settings(&mut conn)?;
                if settings.notifications_enabled {
                    let next_local =
                        Local::now() + ChronoDuration::minutes(i64::from(created.snooze_minutes));
                    let next_label =
                        scheduler::format_time_12h(&next_local.format("%H:%M").to_string());
                    scheduler::send_notification(
                        &app,
                        &format!("Snoozed for {} min", created.snooze_minutes),
                        &format!("Next alert at {next_label}."),
                    );
                }
            }
            _ => {}
        }
    }

    if !is_preview_window {
        lock.allow_close.store(true, Ordering::SeqCst);
    }
    window.close().map_err(|err| err.to_string())?;
    Ok(())
}

#[cfg(target_os = "macos")]
fn build_app_menu<R: tauri::Runtime>(handle: &AppHandle<R>) -> tauri::Result<Menu<R>> {
    let app_name = handle
        .config()
        .product_name
        .clone()
        .unwrap_or_else(|| handle.package_info().name.clone());
    let app_submenu = Submenu::with_items(
        handle,
        app_name,
        true,
        &[
            &PredefinedMenuItem::hide(handle, None)?,
            &PredefinedMenuItem::hide_others(handle, None)?,
            &PredefinedMenuItem::separator(handle)?,
            &PredefinedMenuItem::quit(handle, None)?,
        ],
    )?;

    Menu::with_items(handle, &[&app_submenu])
}

#[cfg(not(target_os = "macos"))]
fn build_app_menu<R: tauri::Runtime>(handle: &AppHandle<R>) -> tauri::Result<Menu<R>> {
    Menu::new(handle)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let app = tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            focus_existing_window(app);
        }))
        .manage(AlarmPopupLock {
            allow_close: Arc::new(AtomicBool::new(false)),
            create_lock: Mutex::new(()),
        })
        .setup(|app| {
            let data_dir = app
                .path()
                .app_data_dir()
                .map_err(|err| Box::new(err) as Box<dyn std::error::Error>)?;
            let db_path = data_dir.join("daily_survey.db");
            let conn = init_connection(&db_path)?;
            app.manage(DbState(Mutex::new(conn)));

            if let Some(main_win) = app.get_webview_window("main") {
                let main_handle = main_win.clone();
                main_win.on_window_event(move |event| {
                    if let WindowEvent::CloseRequested { api, .. } = event {
                        api.prevent_close();
                        let _ = main_handle.hide();
                    }
                });
            }

            scheduler::start_scheduler(app.handle().clone());
            Ok(())
        })
        .menu(build_app_menu)
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_notification::init())
        .invoke_handler(tauri::generate_handler![
            greet,
            open_alarm_popup,
            dismiss_alarm_popup,
            commands::list_alarm_templates,
            commands::get_alarm_template,
            commands::get_today_alarm_status,
            commands::create_alarm_template,
            commands::update_alarm_template,
            commands::toggle_alarm_template,
            commands::delete_alarm_template,
            commands::create_schedule_response,
            commands::list_schedule_responses,
            commands::list_history_entries,
            commands::create_snooze,
            commands::list_snoozes,
            commands::resolve_snooze,
            commands::get_app_settings,
            commands::update_app_settings
        ])
        .build(tauri::generate_context!())
        .expect("error while building tauri application");

    app.run(|app_handle, event| {
        #[cfg(target_os = "macos")]
        if let RunEvent::Reopen {
            has_visible_windows,
            ..
        } = event
        {
            if !has_visible_windows {
                focus_existing_window(app_handle);
            }
        }
        #[cfg(not(target_os = "macos"))]
        let _ = (app_handle, event);
    });
}
