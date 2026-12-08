import type {
  ParsedDoorMessage,
  DoorCommand,
  DoorEventType,
} from "../types/door";

export const parseDoorMessage = (message: string): ParsedDoorMessage | null => {
  const input = message.trim();

  if (!input) return null;

  // 배터리 명령어: b 18
  if (/^b(?:\s|$)/.test(input)) {
    const match = input.match(/^b\s+(\d+)$/);

    if (!match) return null;

    const batteryLevel = Number(match[1]);

    // 배터리 범위 검사
    if (batteryLevel < 0 || batteryLevel > 100) {
      return null;
    }

    return {
      command: "b",
      type: "BATTERY",
      batteryLevel,
    };
  }

  // 단일 명령어
  const commandMap: Record<string, Exclude<DoorCommand, "b">> = {
    i: "i",
    p: "p",
    f: "f",
    k: "k",
    s: "s",
    e: "e",
    q: "q",
  };

  const command = commandMap[input];

  if (!command) return null;

  const typeMap: Record<Exclude<DoorCommand, "b">, DoorEventType> = {
    i: "INTRUSION",
    p: "PASSWORD_SUCCESS",
    f: "PASSWORD_FAIL",
    k: "KNOCK_FAIL",
    s: "FORCED_OPEN",
    e: "INPUT",
    q: "OFFLINE",
  };

  return {
    command,
    type: typeMap[command],
  };
};
