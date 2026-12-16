import { BellIcon, LockIcon, UnlockIcon } from "lucide-react";
import { useState } from "react";
import { NavLink } from "react-router";

import Button from "../components/Button";
import EventRow from "../components/EventRow";

import { useDoorStore } from "../stores/doorStore";
import { getEventInfo } from "../utils/doorEventMapper";
import { sendUnlockCommand } from "../services/doorCommand";
import { useDoorOnline } from "../hooks/useDoorOnline";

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

  // Firebase 로딩 및 오류 상태
  const isStatusLoading = useDoorStore((state) => state.isStatusLoading);
  const isEventsLoading = useDoorStore((state) => state.isEventsLoading);

  const statusError = useDoorStore((state) => state.statusError);
  const eventsError = useDoorStore((state) => state.eventsError);

  // 최신순 정렬
  const recentEvents = [...events].sort((a, b) => b.at - a.at);

  // 가장 최근 이벤트
  const latestEvent = recentEvents[0];

  // 침입, 강제 개방, 배터리 부족 확인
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
  const isOnline = useDoorOnline();

  const lastUpdated = doorInfo?.updatedAt
    ? formatTime(doorInfo.updatedAt)
    : "-";

  // 최신 문 상태 이벤트
  const latestDoorState = recentEvents.find((event) =>
    ["O", "L"].includes(event.code.toUpperCase()),
  );

  const isLocked = latestDoorState?.code.toUpperCase() === "L";

  // 문 상태 안내 메시지
  const getDoorStatusMessage = () => {
    if (isStatusLoading) {
      return "도어락 상태를 확인하고 있어요.";
    }

    if (statusError) {
      return "도어락 상태를 불러오지 못했어요.";
    }

    if (!doorInfo) {
      return "도어락 상태 데이터가 없습니다.";
    }

    if (isEventsLoading) {
      return "출입 기록을 확인하고 있어요.";
    }

    if (eventsError) {
      return "출입 기록을 불러오지 못했어요.";
    }

    if (!latestDoorState) {
      return "아직 출입 기록이 없습니다.";
    }

    const time = formatTime(latestDoorState.at);

    return isLocked
      ? `${time} 문이 닫혀 자동으로 잠겼어요.`
      : `${time} 문이 열린 상태예요.`;
  };

  // 원격 열기
  const [isSending, setIsSending] = useState(false);
  const [commandError, setCommandError] = useState("");

  const handleRemoteUnlock = async () => {
    if (isSending || isStatusLoading || statusError || !isOnline) {
      return;
    }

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

  // 배터리 표시 너비 제한
  const batteryWidth = Math.min(100, Math.max(0, batteryLevel));

  // 원격 열기 버튼 상태
  const isUnlockDisabled =
    isSending || isStatusLoading || !!statusError || !isOnline;

  const unlockLabel = isStatusLoading
    ? "상태 확인 중..."
    : isSending
      ? "전송 중..."
      : !isOnline
        ? "오프라인"
        : "원격 열기";

  return (
    <div className="flex flex-col lg:flex-row w-full h-full bg-bg">
      <div className="flex flex-col w-full gap-3.5 px-5 pt-7 lg:gap-6 lg:px-12 lg:py-10">
        {/* 상단 헤더 */}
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
              isStatusLoading
                ? "bg-[#efece4]"
                : statusError || !isOnline
                  ? "bg-[#f7e3e0]"
                  : "bg-[#e2f0e7]"
            }`}
          >
            <div
              className={`w-2 h-2 rounded-full ${
                isStatusLoading
                  ? "bg-sub"
                  : statusError || !isOnline
                    ? "bg-alarm"
                    : "bg-ok"
              }`}
            />

            <div
              className={`text-xs ${
                isStatusLoading
                  ? "text-sub"
                  : statusError || !isOnline
                    ? "text-alarm"
                    : "text-ok"
              }`}
            >
              {isStatusLoading
                ? "연결 확인 중"
                : statusError
                  ? "상태 조회 실패"
                  : isOnline
                    ? "온라인 · 상시 연결"
                    : "오프라인"}
            </div>
          </div>
        </div>

        {/* 침입 및 배터리 알림 */}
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

        {/* 메인 콘텐츠 */}
        <div className="flex flex-col lg:flex-row lg:grid-rows-2 w-full gap-6">
          <div className="flex flex-col w-full gap-6">
            {/* 도어락 상태 */}
            <div className="flex flex-col w-full gap-3 p-7 rounded-[20px] bg-dark">
              <div className="flex w-13 h-13 items-center justify-center rounded-[14px] bg-[#2a3846]">
                {latestDoorState ? (
                  isLocked ? (
                    <LockIcon className="w-7 h-7 text-white" />
                  ) : (
                    <UnlockIcon className="w-7 h-7 text-white" />
                  )
                ) : (
                  <LockIcon className="w-7 h-7 text-[#7D8794]" />
                )}
              </div>

              <div className="font-bold text-[38px] text-white">
                {isStatusLoading
                  ? "확인 중"
                  : statusError
                    ? "조회 실패"
                    : !doorInfo
                      ? "확인 불가"
                      : latestDoorState
                        ? isLocked
                          ? "잠김"
                          : "열림"
                        : "기록 없음"}
              </div>

              <div className="text-[#a9b0b9]">{getDoorStatusMessage()}</div>
            </div>

            {/* 배터리 및 문 앞 */}
            <div className="flex w-full gap-4">
              {/* 배터리 */}
              <div className="flex flex-col w-full gap-1.5 p-4.5 rounded-2xl bg-white border border-line">
                <div className="text-sm text-sub">배터리</div>

                <div className="font-bold text-[22px] text-[#1b2430]">
                  {isStatusLoading
                    ? "조회 중..."
                    : statusError
                      ? "조회 실패"
                      : doorInfo
                        ? `${batteryLevel}%`
                        : "-"}
                </div>

                <div className="flex h-1.5 rounded-xs bg-[#efece4]">
                  <div
                    className="h-full rounded-xs bg-brand"
                    style={{
                      width: doorInfo ? `${batteryWidth}%` : "0%",
                    }}
                  />
                </div>

                <div className="text-xs text-sub">
                  {isStatusLoading
                    ? "배터리 확인 중"
                    : statusError
                      ? "배터리 조회 실패"
                      : doorInfo
                        ? batteryLevel <= 20
                          ? "배터리 부족"
                          : "배터리 잔량"
                        : "데이터 없음"}
                </div>
              </div>

              {/* 문 앞 */}
              <div className="flex flex-col w-full gap-1.5 p-4.5 rounded-2xl bg-white border border-line">
                <div className="text-sm text-sub">문 앞</div>

                <div className="font-bold text-[22px] text-[#1b2430]">
                  확인 불가
                </div>

                <div className="text-xs text-sub">센서 데이터 미연결</div>
              </div>
            </div>

            {/* 원격 열기 */}
            <Button
              label={unlockLabel}
              onClick={handleRemoteUnlock}
              disabled={isUnlockDisabled}
            />

            {commandError && (
              <div className="text-sm text-alarm">{commandError}</div>
            )}

            {statusError && (
              <div className="text-sm text-alarm">
                도어락 상태를 확인할 수 없습니다.
              </div>
            )}
          </div>

          {/* 최근 기록 */}
          <div className="flex flex-col w-full max-h-120 px-6 pt-5 pb-2 overflow-hidden rounded-2xl bg-white border border-line">
            <div className="flex w-full justify-between pb-2.5">
              <div className="font-bold text-lg text-[#1b2430]">최근 기록</div>

              <NavLink to="/events" className="text-sm text-brand">
                전체 보기 →
              </NavLink>
            </div>

            <div className="flex flex-col overflow-auto">
              {isEventsLoading ? (
                <div className="py-6 text-center text-sm text-sub">
                  기록을 불러오는 중입니다...
                </div>
              ) : eventsError ? (
                <div className="py-6 text-center text-sm text-alarm">
                  기록을 불러오지 못했습니다.
                </div>
              ) : recentEvents.length === 0 ? (
                <div className="py-6 text-center text-sm text-sub">
                  아직 기록이 없습니다.
                </div>
              ) : (
                recentEvents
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
                  ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
