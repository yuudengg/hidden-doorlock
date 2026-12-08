import type { DoorEvent, EventDisplayStatus } from "../types/door";

export interface EventDisplayInfo {
  title: string;
  description: string;
  method: string;
  status: EventDisplayStatus;
  category: "ALERT" | "ACCESS" | "BATTERY";
}

export const getEventInfo = (event: DoorEvent): EventDisplayInfo | null => {
  switch (event.code.toUpperCase()) {
    case "I":
      return null;

    case "B":
      return {
        title: "배터리 부족",
        description: "배터리 잔량이 부족합니다.",
        method: "배터리",
        status: "OTHER",
        category: "BATTERY",
      };

    case "L":
      return {
        title: "잠김",
        description: "자동 잠금",
        status: "LOCKED",
        method: "도어락",
        category: "ACCESS",
      };

    case "O":
      switch (event.data.trim().toUpperCase()) {
        case "P":
          return {
            title: "열림",
            description: "비밀번호",
            status: "OPEN",
            method: "비밀번호",
            category: "ACCESS",
          };
        case "R":
          return {
            title: "열림",
            description: "원격 (웹 앱)",
            status: "OPEN",
            method: "원격 (웹 앱)",
            category: "ACCESS",
          };
        default:
          return null;
      }

    case "F":
      return {
        title: "비밀번호 실패",
        description: event.data || "비밀번호 불일치",
        status: "OTHER",
        method: "도어락",
        category: "ALERT",
      };

    case "K":
      return {
        title: "틀린 노크 반복",
        description: event.data || "3회 연속 불일치",
        status: "OTHER",
        method: "도어락",
        category: "ALERT",
      };

    case "S":
      return {
        title: "침입 감지",
        description: "강제 개방",
        status: "INTRUSION",
        method: "도어락",
        category: "ALERT",
      };

    default:
      return {
        title: "기타 기록",
        description: event.data || "도어락 이벤트",
        status: "OTHER",
        method: "도어락",
        category: "ALERT",
      };
  }
};
