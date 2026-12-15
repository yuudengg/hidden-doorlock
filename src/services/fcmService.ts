import {
  getMessaging,
  getToken,
  onMessage,
  isSupported,
} from "firebase/messaging";
import { ref, set } from "firebase/database";
import { app, auth, db } from "../lib/firebase";

const VAPID_KEY = import.meta.env.VITE_FIREBASE_VAPID_KEY;

// 브라우저별 기기 식별자
const getDeviceId = () => {
  const key = "doorlock-fcm-device-id";

  let deviceId = localStorage.getItem(key);

  if (!deviceId) {
    deviceId = crypto.randomUUID();
    localStorage.setItem(key, deviceId);
  }

  return deviceId;
};

// 알림 권한 요청 및 기기 등록
export const registerFcmToken = async () => {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("로그인이 필요합니다.");
  }

  if (!VAPID_KEY) {
    throw new Error("VAPID 공개 키가 설정되지 않았습니다.");
  }

  if (!(await isSupported())) {
    throw new Error("이 브라우저는 FCM을 지원하지 않습니다.");
  }

  const permission = await Notification.requestPermission();

  if (permission !== "granted") {
    throw new Error("알림 권한이 허용되지 않았습니다.");
  }

  const swPath = import.meta.env.DEV
    ? "/src/firebase-messaging-sw.ts"
    : "/firebase-messaging-sw.js";

  const registration = await navigator.serviceWorker.register(swPath, {
    type: "module",
    scope: "/",
  });

  const messaging = getMessaging(app);

  const token = await getToken(messaging, {
    vapidKey: VAPID_KEY,
    serviceWorkerRegistration: registration,
  });

  if (!token) {
    throw new Error("FCM 토큰을 발급받지 못했습니다.");
  }

  const deviceId = getDeviceId();

  await set(ref(db, `door/notificationTokens/${user.uid}/${deviceId}`), token);

  return token;
};

// 앱이 열려 있을 때 수신하는 메시지
export const listenForegroundMessages = async (
  callback: (payload: unknown) => void,
) => {
  if (!(await isSupported())) {
    return () => {};
  }

  const messaging = getMessaging(app);

  return onMessage(messaging, (payload) => {
    callback(payload);
  });
};
