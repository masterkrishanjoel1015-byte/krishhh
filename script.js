
/* =========================================
   OVERTHINKING HELPER
   SHARED JAVASCRIPT
========================================= */

/* GET CURRENT USER */

function getCurrentUser() {
    try {
        return JSON.parse(
            localStorage.getItem("oh_logged_user") ||
            localStorage.getItem("oh_user") ||
            "null"
        );
    } catch (error) {
        return null;
    }
}

/* CHECK LOGIN */

function requireLogin() {
    const user = getCurrentUser();

    if (!user || !user.email) {
        alert("Please login to continue.");
        window.location.href = "login.html";
        return false;
    }

    return true;
}

/* LOGOUT */

function logoutUser() {
    if (confirm("Are you sure you want to logout?")) {
        localStorage.removeItem("oh_logged_user");
        localStorage.removeItem("oh_user");

        if ("speechSynthesis" in window) {
            speechSynthesis.cancel();
        }

        window.location.href = "login.html";
    }
}

/* GET USER SETTINGS */

function getUserSettings() {
    const user = getCurrentUser();

    if (!user || !user.email) {
        return {};
    }

    try {
        return JSON.parse(
            localStorage.getItem(
                "oh_settings_" + user.email.toLowerCase()
            ) || "{}"
        );
    } catch (error) {
        return {};
    }
}

/* SAVE USER SETTINGS */

function saveUserSettings(settings) {
    const user = getCurrentUser();

    if (!user || !user.email) {
        return false;
    }

    localStorage.setItem(
        "oh_settings_" + user.email.toLowerCase(),
        JSON.stringify(settings)
    );

    return true;
}

/* VOICE READING */

function speakText(message, language) {
    if (!("speechSynthesis" in window)) {
        alert("Voice reading is not supported in this browser.");
        return;
    }

    const settings = getUserSettings();

    if (settings.voiceEnabled === false) {
        alert("Please enable Read Aloud in Settings.");
        return;
    }

    speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(message);

    speech.lang = language ||
        settings.voiceLanguage ||
        "en-US";

    speech.rate = 0.9;
    speech.pitch = 1;

    speechSynthesis.speak(speech);
}

/* STOP VOICE */

function stopVoice() {
    if ("speechSynthesis" in window) {
        speechSynthesis.cancel();
    }
}

/* VOICE TYPING */

function startVoiceInput(inputId, language) {
    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        alert(
            "Voice typing is not supported in this browser. " +
            "Try a compatible browser."
        );
        return;
    }

    const input = document.getElementById(inputId);

    if (!input) {
        alert("Input field was not found.");
        return;
    }

    const settings = getUserSettings();

    const recognition = new SpeechRecognition();

    recognition.lang =
        language ||
        settings.voiceLanguage ||
        "en-US";

    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = function () {
        alert("Listening... Please speak now.");
    };

    recognition.onresult = function (event) {
        const result = event.results[0][0].transcript;

        if (
            input.tagName === "TEXTAREA" ||
            input.type === "text" ||
            input.type === "email"
        ) {
            input.value = result;
        }

        input.dispatchEvent(
            new Event("input", { bubbles: true })
        );

        input.dispatchEvent(
            new Event("change", { bubbles: true })
        );
    };

    recognition.onerror = function () {
        alert("Voice input failed. Please try again.");
    };

    recognition.start();
}

/* CHANGE TEXT SIZE */

function applySavedTextSize() {
    const settings = getUserSettings();

    const sizes = {
        small: "14px",
        normal: "16px",
        large: "19px",
        extra: "22px"
    };

    const size = sizes[settings.textSize];

    if (size) {
        document.documentElement.style.fontSize = size;
    }
}

/* READ PAGE CONTENT */

function readPageContent() {
    const settings = getUserSettings();

    const language =
        settings.voiceLanguage || "en-US";

    const main = document.querySelector("main");

    const content = main
        ? main.innerText
        : document.body.innerText;

    speakText(content, language);
}

/* NOTIFICATION PERMISSION */

async function requestNotifications() {
    if (!("Notification" in window)) {
        alert("Notifications are not supported.");
        return;
    }

    const permission =
        await Notification.requestPermission();

    if (permission === "granted") {
        new Notification("Overthinking Helper", {
            body: "Your notifications are enabled. 💙"
        });
    } else {
        alert("Notification permission was not granted.");
    }
}

/* SHOW A NOTIFICATION */

function showNotification(title, message) {
    if (
        "Notification" in window &&
        Notification.permission === "granted"
    ) {
        new Notification(title, {
            body: message
        });
    }
}

/* DATE AND TIME */

function getTodayDate() {
    return new Date().toISOString().split("T")[0];
}

function getCurrentTime() {
    return new Date().toLocaleTimeString();
}

/* STOP VOICE WHEN LEAVING PAGE */

window.addEventListener("pagehide", function () {
    if ("speechSynthesis" in window) {
        speechSynthesis.cancel();
    }
});

/* APPLY SAVED ACCESSIBILITY SETTINGS */

document.addEventListener("DOMContentLoaded", function () {
    applySavedTextSize();
});
