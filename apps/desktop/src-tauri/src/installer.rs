use std::fs::{self, OpenOptions};
use std::path::{Path, PathBuf};
use std::thread;
use std::time::Duration;

use serde::Serialize;
use tauri::{AppHandle, Emitter, State};
use tauri_plugin_dialog::DialogExt;
use uuid::Uuid;

use crate::db::DbState;
use crate::db::repository;

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct InstallerBootstrapDto {
    pub setup_completed: bool,
    pub default_location: String,
    pub install_location: String,
    pub terms_accepted_at: Option<String>,
    pub app_version: String,
    pub terms_text: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct InstallLocationValidationDto {
    pub valid: bool,
    pub normalized_path: String,
    pub error: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct InstallProgressEvent {
    pub percent: u8,
    pub status_label: String,
    pub detail: String,
}

const EMBEDDED_TERMS: &str = include_str!("../../../../docs/terms.txt");

fn probe_dir_writable(dir: &Path) -> bool {
    let probe_path = dir.join(format!(".daily-survey-probe-{}", Uuid::new_v4()));
    match OpenOptions::new()
        .write(true)
        .create_new(true)
        .open(&probe_path)
    {
        Ok(_) => {
            let _ = fs::remove_file(&probe_path);
            true
        }
        Err(_) => false,
    }
}

/// Return OS-appropriate default install location, preferring standard system paths when writable.
pub fn default_install_location() -> String {
    #[cfg(target_os = "macos")]
    {
        if probe_dir_writable(Path::new("/Applications")) {
            return "/Applications/Daily Survey.app".to_string();
        }
        if let Some(home) = std::env::var_os("HOME") {
            return PathBuf::from(home)
                .join("Applications")
                .join("Daily Survey.app")
                .to_string_lossy()
                .to_string();
        }
        return "/Applications/Daily Survey.app".to_string();
    }

    #[cfg(target_os = "windows")]
    {
        if let Some(local_app_data) = std::env::var_os("LOCALAPPDATA") {
            return PathBuf::from(local_app_data)
                .join("Programs")
                .join("Daily Survey")
                .to_string_lossy()
                .to_string();
        }
        return r"C:\Program Files\Daily Survey".to_string();
    }

    #[cfg(not(any(target_os = "macos", target_os = "windows")))]
    {
        if probe_dir_writable(Path::new("/opt")) {
            return "/opt/daily-survey".to_string();
        }
        if let Some(home) = std::env::var_os("HOME") {
            return PathBuf::from(home)
                .join(".local")
                .join("share")
                .join("daily-survey")
                .to_string_lossy()
                .to_string();
        }
        "/opt/daily-survey".to_string()
    }
}

/// Validate destination path format, parent directory existence, and write permissions.
pub fn validate_install_path(raw: &str) -> InstallLocationValidationDto {
    let trimmed = raw.trim();
    if trimmed.is_empty() {
        return InstallLocationValidationDto {
            valid: false,
            normalized_path: String::new(),
            error: Some("Choose an install location.".to_string()),
        };
    }

    let path = PathBuf::from(trimmed);
    if !path.is_absolute() {
        return InstallLocationValidationDto {
            valid: false,
            normalized_path: trimmed.to_string(),
            error: Some("Enter a full folder path.".to_string()),
        };
    }

    if path.exists() && path.is_file() {
        return InstallLocationValidationDto {
            valid: false,
            normalized_path: trimmed.to_string(),
            error: Some("Selected path is a file, not a folder.".to_string()),
        };
    }

    let existing_ancestor = path.ancestors().find(|ancestor| ancestor.exists());
    let Some(ancestor) = existing_ancestor else {
        return InstallLocationValidationDto {
            valid: false,
            normalized_path: trimmed.to_string(),
            error: Some("Parent folder does not exist.".to_string()),
        };
    };

    if !ancestor.is_dir() {
        return InstallLocationValidationDto {
            valid: false,
            normalized_path: trimmed.to_string(),
            error: Some("Parent path is not a folder.".to_string()),
        };
    }

    if !probe_dir_writable(ancestor) {
        return InstallLocationValidationDto {
            valid: false,
            normalized_path: trimmed.to_string(),
            error: Some("Folder is not writable. Choose another location.".to_string()),
        };
    }

    InstallLocationValidationDto {
        valid: true,
        normalized_path: path.to_string_lossy().to_string(),
        error: None,
    }
}

#[tauri::command]
pub fn get_installer_state(
    app: AppHandle,
    state: State<'_, DbState>,
) -> Result<InstallerBootstrapDto, String> {
    let mut conn = state
        .0
        .lock()
        .map_err(|_| "Database connection lock poisoned".to_string())?;
    let persisted = repository::get_install_state(&mut conn)?;
    let default_location = default_install_location();
    let install_location = persisted
        .install_location
        .clone()
        .unwrap_or_else(|| default_location.clone());

    Ok(InstallerBootstrapDto {
        setup_completed: persisted.setup_completed,
        default_location,
        install_location,
        terms_accepted_at: persisted.terms_accepted_at,
        app_version: app.package_info().version.to_string(),
        terms_text: EMBEDDED_TERMS.to_string(),
    })
}

#[tauri::command]
pub fn validate_install_location(location: String) -> InstallLocationValidationDto {
    validate_install_path(&location)
}

#[tauri::command]
pub async fn pick_install_location(app: AppHandle) -> Result<Option<String>, String> {
    let picked = tauri::async_runtime::spawn_blocking(move || {
        app.dialog()
            .file()
            .set_title("Choose Install Location")
            .blocking_pick_folder()
    })
    .await
    .map_err(|err| err.to_string())?;

    let Some(file_path) = picked else {
        return Ok(None);
    };
    let folder = file_path.into_path().map_err(|err| err.to_string())?;
    let app_folder = if cfg!(target_os = "macos") {
        "Daily Survey.app"
    } else {
        "Daily Survey"
    };

    let target = if folder
        .file_name()
        .and_then(|n| n.to_str())
        .is_some_and(|name| name == app_folder || name == "Daily Survey")
    {
        folder
    } else {
        folder.join(app_folder)
    };

    Ok(Some(target.to_string_lossy().to_string()))
}

#[tauri::command]
pub async fn run_installation(
    app: AppHandle,
    state: State<'_, DbState>,
    location: String,
    accepted_terms: bool,
) -> Result<InstallerBootstrapDto, String> {
    if !accepted_terms {
        return Err("Accept the Terms and Conditions to continue.".to_string());
    }

    let validation = validate_install_path(&location);
    if !validation.valid {
        return Err(validation
            .error
            .unwrap_or_else(|| "Invalid install location.".to_string()));
    }

    let normalized = validation.normalized_path;
    let steps = [
        (15_u8, "Preparing setup...", normalized.clone()),
        (50_u8, "Configuring install location...", normalized.clone()),
        (
            85_u8,
            "Setting up local storage...",
            "SQLite database ready".to_string(),
        ),
    ];

    for (percent, status_label, detail) in steps {
        let _ = app.emit(
            "installer://progress",
            InstallProgressEvent {
                percent,
                status_label: status_label.to_string(),
                detail,
            },
        );
        thread::sleep(Duration::from_millis(220));
    }

    let target_path = Path::new(&normalized);
    if !target_path.exists() {
        fs::create_dir_all(target_path).map_err(|err| err.to_string())?;
    }

    let saved = {
        let mut conn = state
            .0
            .lock()
            .map_err(|_| "Database connection lock poisoned".to_string())?;
        repository::complete_install_state(&mut conn, normalized.clone())?
    };

    let _ = app.emit(
        "installer://progress",
        InstallProgressEvent {
            percent: 100,
            status_label: "Installation complete".to_string(),
            detail: normalized,
        },
    );

    Ok(InstallerBootstrapDto {
        setup_completed: saved.setup_completed,
        default_location: default_install_location(),
        install_location: saved.install_location.unwrap_or_default(),
        terms_accepted_at: saved.terms_accepted_at,
        app_version: app.package_info().version.to_string(),
        terms_text: EMBEDDED_TERMS.to_string(),
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn validates_install_paths_correctly() {
        let empty = validate_install_path("   ");
        assert!(!empty.valid);
        assert!(empty.error.is_some());

        let relative = validate_install_path("relative/folder");
        assert!(!relative.valid);

        let temp_dir = std::env::temp_dir().join(format!("daily-survey-test-{}", Uuid::new_v4()));
        fs::create_dir_all(&temp_dir).expect("create temp dir");

        let file_path = temp_dir.join("some-file.txt");
        fs::write(&file_path, "test").expect("write probe file");
        let file_res = validate_install_path(file_path.to_str().unwrap());
        assert!(!file_res.valid);

        let target = temp_dir.join("Daily Survey.app");
        let valid_res = validate_install_path(target.to_str().unwrap());
        assert!(valid_res.valid);
        assert_eq!(valid_res.normalized_path, target.to_string_lossy());

        let _ = fs::remove_dir_all(&temp_dir);
    }
}
