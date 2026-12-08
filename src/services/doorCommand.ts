import { push, ref, set } from "firebase/database";
import { db } from "../lib/firebase";

export const sendUnlockCommand = async () => {
  const commandRef = push(ref(db, "door/commands"));

  await set(commandRef, {
    code: "U",
    result: "pending",
  });
};
