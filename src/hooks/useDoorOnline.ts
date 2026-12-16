import { useEffect, useState } from "react";
import { useDoorStore } from "../stores/doorStore";

// ESP는 1분마다 updatedAt을 새로 적는다 → 3분 넘게 안 바뀌면 오프라인
const OFFLINE_AFTER_MS = 3 * 60 * 1000;

export const useDoorOnline = () => {
  const doorInfo = useDoorStore((state) => state.doorInfo);
  const [now, setNow] = useState(() => Date.now());

  // Firebase 값이 안 바뀌어도 30초마다 다시 확인
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30 * 1000);
    return () => clearInterval(timer);
  }, []);

  if (!doorInfo) return undefined; // 아직 불러오는 중

  return (
    doorInfo.online === true && now - doorInfo.updatedAt < OFFLINE_AFTER_MS
  );
};
