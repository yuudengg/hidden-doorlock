import { ref, onValue } from "firebase/database";

import type { FirebaseDoorStatus, DoorEvent } from "../types/door";

import { db } from "../lib/firebase";

// Firebase 데이터가 객체인지 확인
const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null && !Array.isArray(value);
};

// 도어락 상태 데이터 검증
const isFirebaseDoorStatus = (value: unknown): value is FirebaseDoorStatus => {
  if (!isRecord(value)) return false;

  return (
    typeof value.battery === "number" &&
    Number.isFinite(value.battery) &&
    typeof value.mode === "string" &&
    typeof value.online === "boolean" &&
    typeof value.state === "string" &&
    typeof value.updatedAt === "number" &&
    Number.isFinite(value.updatedAt)
  );
};

// 이벤트 데이터 검증 및 변환
const parseDoorEvent = (id: string, value: unknown): DoorEvent | null => {
  if (!isRecord(value)) return null;

  if (
    typeof value.at !== "number" ||
    !Number.isFinite(value.at) ||
    typeof value.code !== "string"
  ) {
    return null;
  }

  return {
    id,
    at: value.at,
    code: value.code,
    data: typeof value.data === "string" ? value.data : "",
  };
};

// 도어락 현재 상태 구독
export const subscribeDoorStatus = (
  callback: (status: FirebaseDoorStatus | null) => void,
  onError?: (error: Error) => void,
) => {
  const statusRef = ref(db, "door/status");

  return onValue(
    statusRef,
    (snapshot) => {
      const data: unknown = snapshot.val();

      if (data === null) {
        callback(null);
        return;
      }

      if (!isFirebaseDoorStatus(data)) {
        callback(null);
        onError?.(new Error("도어락 상태 데이터 형식이 올바르지 않습니다."));
        return;
      }

      callback(data);
    },
    (error) => {
      console.error("도어락 상태 조회 실패:", error);
      onError?.(error);
    },
  );
};

// 도어락 이벤트 기록 구독
export const subscribeDoorEvents = (
  callback: (events: DoorEvent[]) => void,
  onError?: (error: Error) => void,
) => {
  const eventsRef = ref(db, "door/events");

  return onValue(
    eventsRef,
    (snapshot) => {
      const data: unknown = snapshot.val();

      if (data === null) {
        callback([]);
        return;
      }

      if (!isRecord(data)) {
        callback([]);
        onError?.(new Error("도어락 이벤트 데이터 형식이 올바르지 않습니다."));
        return;
      }

      const events: DoorEvent[] = [];

      Object.entries(data).forEach(([id, value]) => {
        const event = parseDoorEvent(id, value);

        if (event) {
          events.push(event);
        } else {
          console.warn(`잘못된 이벤트 데이터 제외: ${id}`);
        }
      });

      // 최신 기록이 위로 오도록 정렬
      events.sort((a, b) => b.at - a.at);

      callback(events);
    },
    (error) => {
      console.error("도어락 기록 조회 실패:", error);
      onError?.(error);
    },
  );
};
