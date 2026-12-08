// 기존 테스트 명령어
export type DoorCommand = "i" | "p" | "f" | "k" | "s" | "e" | "b" | "q";

export type RemoteCommand = "U" | "Q" | "N" | "W";

// 화면에서 사용할 이벤트 종류
export type DoorEventType =
  | "INTRUSION"
  | "PASSWORD_SUCCESS"
  | "PASSWORD_FAIL"
  | "KNOCK_FAIL"
  | "FORCED_OPEN"
  | "INPUT"
  | "BATTERY"
  | "OFFLINE";

// 파서 결과
export interface ParsedDoorMessage {
  command: DoorCommand;
  type: DoorEventType;
  batteryLevel?: number;
}

// Firebase /door/status
export interface FirebaseDoorStatus {
  battery: number;
  mode: string;
  online: boolean;
  state: string;
  updatedAt: number;
}

export type EventDisplayStatus = "OPEN" | "LOCKED" | "INTRUSION" | "OTHER";

// Firebase /door/events
export interface DoorEvent {
  id: string;
  at: number;
  code: string;
  data: string;
}

export type DoorLockStatus = "LOCKED" | "UNLOCKED";

export type DoorOpenStatus = "OPEN" | "CLOSED";

export type DeviceConnectionStatus = "ONLINE" | "OFFLINE";

export type EventFilter = "ALL" | "ALERT" | "ACCESS" | "BATTERY";
