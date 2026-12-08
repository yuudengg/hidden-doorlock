import { BellIcon, LockIcon, UnlockIcon } from "lucide-react";
import Button from "../components/Button";
import EventRow from "../components/EventRow";
import { NavLink } from "react-router";
import { useDoorStore } from "../stores/doorStore";

import { getEventInfo } from "../utils/doorEventMapper";
import { useState } from "react";
import { sendUnlockCommand } from "../services/doorCommand";

// 시간 변환
const formatTime = (timestamp: number) => {
  return new Date(timestamp).toLocaleTimeString("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
};

const HomePage = () => {
  const doorInfo = useDoorStore((state) => state.doorInfo);
  const events = useDoorStore((state) => state.events);

  // 최신순 정렬
  const recentEvents = [...events].sort((a, b) => b.at - a.at);

  // 가장 최근 이벤트
  const latestEvent = recentEvents[0];

  // 최근 이벤트가 침입 또는 강제 개방인지 확인
  const alertCode = latestEvent?.code.toUpperCase();

  const isAlert = alertCode === "I" || alertCode === "S" || alertCode === "B";

  const alertDescription =
    alertCode === "I"
      ? "잠긴 상태에서 문이 열렸어요"
      : alertCode === "S"
        ? "강제로 문이 열렸어요"
        : alertCode === "B"
          ? "배터리가 부족해요"
          : "";

  // Firebase 상태 데이터
  const batteryLevel = doorInfo?.battery ?? 0;
  const isOnline = doorInfo?.online ?? false;

  const lastUpdated = doorInfo?.updatedAt
    ? formatTime(doorInfo.updatedAt)
    : "-";

  const latestDoorState = recentEvents.find((event) =>
    ["O", "L"].includes(event.code.toUpperCase()),
  );

  const getDoorStatusMessage = () => {
    const latestEvent = recentEvents.find((event) =>
      ["O", "L"].includes(event.code.toUpperCase()),
    );

    if (!latestEvent) {
      return "아직 기록이 없습니다.";
    }

    const time = formatTime(latestEvent.at);
    const code = latestEvent.code.toUpperCase();

    switch (code) {
      case "L":
        return `${time} 문이 닫혀 자동으로 잠겼어요.`;

      case "O":
        return `${time} 잠긴 상태에서 문이 열렸어요.`;
    }
  };

  const isLocked = latestDoorState?.code.toUpperCase() === "L";

  const [isSending, setIsSending] = useState(false);
  const [commandError, setCommandError] = useState("");

  const handleRemoteUnlock = async () => {
    if (isSending || !doorInfo?.online) return;

    setIsSending(true);
    setCommandError("");

    try {
      await sendUnlockCommand();
    } catch (error) {
      console.error("원격 열기 명령 실패:", error);
      setCommandError("명령 전송에 실패했습니다.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row w-full h-full bg-bg">
      <div className="flex flex-col w-full gap-3.5 px-5 pt-7 lg:gap-6 lg:px-12 lg:py-10">
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-0.5">
            <div className="text-sm text-sub">현관 도어락</div>
            <div className="font-bold text-3xl text-[#1b2430]">우리 집</div>
          </div>

          <div className="hidden lg:flex text-sm text-sub">
            마지막 갱신 {lastUpdated}
          </div>

          <div
            className={`lg:hidden flex items-center gap-1.5 px-3 py-1.5 rounded-full ${
              isOnline ? "bg-[#e2f0e7]" : "bg-[#f7e3e0]"
            }`}
          >
            <div
              className={`w-2 h-2 rounded-full ${
                isOnline ? "bg-ok" : "bg-alarm"
              }`}
            />
            <div className={`text-xs ${isOnline ? "text-ok" : "text-alarm"}`}>
              {isOnline ? "온라인 · 상시 연결" : "오프라인"}
            </div>
          </div>
        </div>

        {isAlert && latestEvent && (
          <div
            className={`flex w-full items-center gap-3 px-5 py-3.5 rounded-[14px] border ${
              alertCode === "B"
                ? "bg-[#fff4e5] border-[#f0d5a8]"
                : "bg-[#f7e3e0] border-[#e8b9b3]"
            }`}
          >
            <BellIcon
              className={`w-5.5 h-5.5 ${
                alertCode === "B" ? "text-brand" : "text-alarm"
              }`}
            />

            <div
              className={`font-bold shrink-0 ${
                alertCode === "B" ? "text-brand" : "text-[#8f2a22]"
              }`}
            >
              {alertCode === "I"
                ? "침입 감지"
                : alertCode === "B"
                  ? "배터리 부족"
                  : "강제 개방"}
            </div>

            <div
              className={`text-sm ${
                alertCode === "B" ? "text-brand" : "text-[#8f2a22]"
              }`}
            >
              {formatTime(latestEvent.at)} {alertDescription}
            </div>
          </div>
        )}

        <div className="flex flex-col lg:flex-row lg:grid-rows-2 w-full gap-6">
          <div className="flex flex-col w-full gap-6">
            <div className="flex flex-col w-full gap-3 p-7 rounded-[20px] bg-dark">
              <div className="flex w-13 h-13 items-center justify-center rounded-[14px] bg-[#2a3846]">
                {latestDoorState?.code.toUpperCase() === "L" ? (
                  <LockIcon className="w-7 h-7 text-white" />
                ) : (
                  <UnlockIcon className="w-7 h-7 text-white" />
                )}
              </div>

              <div className="font-bold text-[38px] text-white">
                {latestDoorState ? (isLocked ? "잠김" : "열림") : "확인 중"}
              </div>

              <div className="text-[#a9b0b9]">{getDoorStatusMessage()}</div>
            </div>

            <div className="flex w-full gap-4">
              <div className="flex flex-col w-full gap-1.5 p-4.5 rounded-2xl bg-white border border-line">
                <div className="text-sm text-sub">배터리</div>
                <div className="font-bold text-[22px] text-[#1b2430]">
                  {doorInfo ? `${batteryLevel}%` : "-"}
                </div>
                <div className="flex h-1.5 rounded-xs bg-[#efece4]">
                  <div
                    className="h-full rounded-xs bg-brand"
                    style={{
                      width: `${Math.min(100, Math.max(0, batteryLevel))}%`,
                    }}
                  />
                </div>
                <div className="text-xs text-sub">
                  {batteryLevel <= 20 && doorInfo
                    ? "배터리 부족"
                    : "배터리 잔량"}
                </div>
              </div>

              <div className="flex flex-col w-full gap-1.5 p-4.5 rounded-2xl bg-white border border-line">
                <div className="text-sm text-sub">문 앞</div>
                <div className="font-bold text-[22px] text-[#1b2430]">
                  확인 불가
                </div>
                <div className="text-xs text-sub">센서 데이터 미연결</div>
              </div>
            </div>

            <Button
              label={isSending ? "전송 중..." : "원격 열기"}
              onClick={handleRemoteUnlock}
              disabled={isSending || !doorInfo?.online}
            />
            {commandError && (
              <div className="text-sm text-alarm">{commandError}</div>
            )}
          </div>

          <div className="flex flex-col w-full max-h-120 px-6 pt-5 pb-2 overflow-hidden rounded-2xl bg-white border border-line">
            <div className="flex w-full justify-between pb-2.5">
              <div className="font-bold text-lg text-[#1b2430]">최근 기록</div>
              <NavLink to="/events" className="text-sm text-brand">
                전체 보기 →
              </NavLink>
            </div>

            <div className="flex flex-col overflow-auto">
              {recentEvents
                .map((event) => ({
                  event,
                  info: getEventInfo(event),
                }))
                .filter(
                  (
                    item,
                  ): item is {
                    event: (typeof recentEvents)[number];
                    info: NonNullable<typeof item.info>;
                  } => item.info !== null,
                )
                .slice(0, 5)
                .map(({ event, info }) => (
                  <EventRow
                    key={event.id}
                    title={info.title}
                    description={info.description}
                    time={formatTime(event.at)}
                    status={info.status}
                  />
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
