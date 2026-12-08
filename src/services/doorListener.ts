import { ref, onValue } from "firebase/database";

import type { FirebaseDoorStatus, DoorEvent } from "../types/door";
import { db } from "../lib/firebase";

// 도어락 현재 상태 구독
export const subscribeDoorStatus = (
  callback: (status: FirebaseDoorStatus | null) => void,
) => {
  const statusRef = ref(db, "door/status");

  return onValue(
    statusRef,
    (snapshot) => {
      const data = snapshot.val();

      callback(data);
    },
    (error) => {
      console.error("도어락 상태 조회 실패:", error);
    },
  );
};

// 도어락 이벤트 기록 구독
export const subscribeDoorEvents = (
  callback: (events: DoorEvent[]) => void,
) => {
  const eventsRef = ref(db, "door/events");

  return onValue(
    eventsRef,
    (snapshot) => {
      const data = snapshot.val();

      if (!data) {
        callback([]);
        return;
      }

      const events: DoorEvent[] = Object.entries(data).map(([id, value]) => ({
        id,
        ...(value as Omit<DoorEvent, "id">),
      }));

      // 최신 기록이 위로 오도록 정렬
      events.sort((a, b) => b.at - a.at);

      callback(events);
    },
    (error) => {
      console.error("도어락 기록 조회 실패:", error);
    },
  );
};
