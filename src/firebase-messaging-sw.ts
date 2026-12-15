import { initializeApp } from "firebase/app";
import { getMessaging, onBackgroundMessage } from "firebase/messaging/sw";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

const sw = self as unknown as ServiceWorkerGlobalScope;

onBackgroundMessage(messaging, async (payload) => {
  console.log("백그라운드 메시지 수신:", payload);

  // Firebase SDK가 자동 표시하는 알림은 중복 표시하지 않음
  if (payload.notification) return;

  const title = payload.data?.title || "히든 도어락";

  const options: NotificationOptions = {
    body: payload.data?.body || "도어락에서 알림이 도착했습니다.",
    icon: "/favicon.ico",
    badge: "/favicon.ico",
    data: payload.data,
  };

  await sw.registration.showNotification(title, options);
});
