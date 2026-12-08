import { onValue, ref, set } from "firebase/database";
import { auth, db } from "../lib/firebase";

export interface NotificationSettings {
  batteryAlertsEnabled: boolean;
}

// 알림 설정 실시간 구독
export const subscribeNotificationSettings = (
  callback: (settings: NotificationSettings) => void,
  onError?: (error: Error) => void,
) => {
  const user = auth.currentUser;

  if (!user) {
    onError?.(new Error("로그인이 필요합니다."));
    return () => {};
  }

  const settingsRef = ref(db, `door/notificationSettings/${user.uid}`);

  return onValue(
    settingsRef,
    (snapshot) => {
      const data = snapshot.val();

      callback({
        batteryAlertsEnabled:
          typeof data?.batteryAlertsEnabled === "boolean"
            ? data.batteryAlertsEnabled
            : false,
      });
    },
    (error) => {
      console.error("알림 설정 조회 실패:", error);
      onError?.(error);
    },
  );
};

// 알림 설정 저장
export const updateBatteryAlertSetting = async (enabled: boolean) => {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("로그인이 필요합니다.");
  }

  await set(
    ref(db, `door/notificationSettings/${user.uid}/batteryAlertsEnabled`),
    enabled,
  );
};
