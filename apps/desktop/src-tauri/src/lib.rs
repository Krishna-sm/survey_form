mod commands;
mod db;

use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex};
use tauri::menu::{Menu, PredefinedMenuItem, Submenu};
use tauri::{AppHandle, Manager, State, WebviewUrl, WebviewWindowBuilder, WindowEvent};

use db::{DbState, init_connection};

struct AlarmPopupLock(Arc<AtomicBool>);

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[tauri::command]
fn open_alarm_popup(
    app: AppHandle,
    lock: State<'_, AlarmPopupLock>,
    template_id: String,
    time_label: String,
) -> Result<(), String> {
    lock.0.store(false, Ordering::SeqCst);

    if let Some(existing) = app.get_webview_window("alarm-popup") {
        let _ = existing.show();
        let _ = existing.set_focus();
        return Ok(());
    }

    let route = format!("index.html?window=popup&id={template_id}");
    let allow_close = lock.0.clone();

    let popup = WebviewWindowBuilder::new(&app, "alarm-popup", WebviewUrl::App(route.into()))
        .title(format!("Daily Survey — {time_label}"))
        .inner_size(640.0, 640.0)
        .resizable(false)
        .maximizable(false)
        .minimizable(false)
        .closable(false)
        .fullscreen(false)
        .always_on_top(true)
        .center()
        .build()
        .map_err(|err| err.to_string())?;

    popup.on_window_event(move |event| {
        if let WindowEvent::CloseRequested { api, .. } = event {
            if !allow_close.load(Ordering::SeqCst) {
                api.prevent_close();
            }
        }
    });

    Ok(())
}

#[tauri::command]
fn dismiss_alarm_popup(
    app: AppHandle,
    lock: State<'_, AlarmPopupLock>,
    action: String,
    template_id: String,
) -> Result<(), String> {
    let _ = (action, template_id);
    lock.0.store(true, Ordering::SeqCst);
    if let Some(popup) = app.get_webview_window("alarm-popup") {
        popup.close().map_err(|err| err.to_string())?;
    }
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
    tauri::Builder::default()
        .manage(AlarmPopupLock(Arc::new(AtomicBool::new(false))))
        .setup(|app| {
            let data_dir = app
                .path()
                .app_data_dir()
                .map_err(|err| Box::new(err) as Box<dyn std::error::Error>)?;
            let db_path = data_dir.join("daily_survey.db");
            let conn = init_connection(&db_path)?;
            app.manage(DbState(Mutex::new(conn)));
            Ok(())
        })
        .menu(build_app_menu)
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            greet,
            open_alarm_popup,
            dismiss_alarm_popup,
            commands::list_alarm_templates,
            commands::get_alarm_template,
            commands::create_alarm_template,
            commands::update_alarm_template,
            commands::toggle_alarm_template,
            commands::delete_alarm_template,
            commands::create_schedule_response,
            commands::list_schedule_responses,
            commands::create_snooze,
            commands::list_snoozes,
            commands::resolve_snooze
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
