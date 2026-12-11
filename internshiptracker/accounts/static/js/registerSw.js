const enableButton = document.getElementById('enable-notifications');
const statusMessage = document.getElementById('notification-status');

function setStatus(message) {
    statusMessage.textContent = message;
}

function urlBase64ToUint8Array(value) {
    const padding = '='.repeat((4 - value.length % 4) % 4);
    const base64 = (value + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = window.atob(base64);
    return Uint8Array.from(rawData, (character) => character.charCodeAt(0));
}

function getNotificationGroup() {
    let group = localStorage.getItem('notification-group');
    if (!group) {
        group = crypto.randomUUID();
        localStorage.setItem('notification-group', group);
    }
    return group;
}

async function enableNotifications() {
    if (!window.isSecureContext) {
        throw new Error('Notifications require HTTPS or localhost.');
    }
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
        throw new Error('Push notifications are not supported by this browser.');
    }

    const vapidKey = document.querySelector('meta[name="vapid-key"]')?.content;
    if (!vapidKey) {
        throw new Error('Notifications are not configured on this server yet.');
    }

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
        throw new Error('Allow notifications in your browser to enable them.');
    }

    const registration = await navigator.serviceWorker.register('/sw.js');
    const subscription = await registration.pushManager.getSubscription() ||
        await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(vapidKey),
        });

    const response = await fetch('/webpush/save_information', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            status_type: 'subscribe',
            subscription: subscription.toJSON(),
            browser: navigator.userAgent.slice(0, 100),
            user_agent: navigator.userAgent,
            group: getNotificationGroup(),
        }),
    });
    if (response.status !== 201) {
        throw new Error('The server could not save your notification subscription.');
    }

    await registration.showNotification('Notifications enabled', {
        body: 'This browser is now set up to receive internship updates.',
    });
}

enableButton?.addEventListener('click', async () => {
    enableButton.disabled = true;
    setStatus('Enabling notifications...');
    try {
        await enableNotifications();
        enableButton.textContent = 'Notifications Enabled';
        setStatus('You will receive internship updates in this browser.');
    } catch (error) {
        setStatus(error.message || 'Could not enable notifications. Please try again.');
        enableButton.disabled = false;
    }
});