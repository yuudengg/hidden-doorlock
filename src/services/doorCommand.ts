import { push, ref, set } from "firebase/database";
import { db } from "../lib/firebase";

// 원격 열기 명령 전송
export const sendUnlockCommand = async () => {
  const commandRef = push(ref(db, "door/commands"));

  if (!commandRef.key) {
    throw new Error("명령 ID를 생성하지 못했습니다.");
  }

  await set(commandRef, {
    code: "U",
    result: "pending",
  });

  return commandRef.key;
};
