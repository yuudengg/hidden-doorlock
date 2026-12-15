import { useMemo, useState } from "react";

import EventRow from "../components/EventRow";
import TableRow from "../components/TableRow";

import { useDoorStore } from "../stores/doorStore";
import { getEventInfo } from "../utils/doorEventMapper";

import type { EventFilter } from "../types/door";

const filters: { label: string; value: EventFilter }[] = [
  { label: "전체", value: "ALL" },
  { label: "침입·경보", value: "ALERT" },
  { label: "출입", value: "ACCESS" },
  { label: "배터리", value: "BATTERY" },
];

// 시간 변환
const formatTime = (timestamp: number) => {
  return new Date(timestamp).toLocaleTimeString("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
};

// 날짜 키 생성
const getDateKey = (timestamp: number) => {
  const date = new Date(timestamp);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// 날짜 표시
const formatDateLabel = (
  dateKey: string,
  todayKey: string,
  yesterdayKey: string,
) => {
  const [year, month, day] = dateKey.split("-").map(Number);

  if (dateKey === todayKey) {
    return `오늘 · ${month}월 ${day}일`;
  }

  if (dateKey === yesterdayKey) {
    return `어제 · ${month}월 ${day}일`;
  }

  return `${year}년 ${month}월 ${day}일`;
};

const EventsPage = () => {
  const events = useDoorStore((state) => state.events);

  // Firebase 로딩 및 오류 상태
  const isEventsLoading = useDoorStore((state) => state.isEventsLoading);

  const eventsError = useDoorStore((state) => state.eventsError);

  const [selectedFilter, setSelectedFilter] = useState<EventFilter>("ALL");

  const { groupedEvents, totalCount, todayKey, yesterdayKey } = useMemo(() => {
    const now = new Date();

    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    // 오늘 포함 최근 7일
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayKey = getDateKey(today.getTime());
    const yesterdayKey = getDateKey(yesterday.getTime());

    const filtered = events
      .filter((event) => {
        const eventDate = new Date(event.at);

        return eventDate >= sevenDaysAgo && eventDate < tomorrow;
      })
      .map((event) => ({
        event,
        info: getEventInfo(event),
      }))
      .filter(
        (
          item,
        ): item is {
          event: (typeof events)[number];
          info: NonNullable<typeof item.info>;
        } => item.info !== null,
      )
      .filter(({ info }) =>
        selectedFilter === "ALL" ? true : info.category === selectedFilter,
      )
      .sort((a, b) => b.event.at - a.event.at);

    // 날짜별 그룹화
    const groups = new Map<string, typeof filtered>();

    filtered.forEach((item) => {
      const key = getDateKey(item.event.at);

      if (!groups.has(key)) {
        groups.set(key, []);
      }

      groups.get(key)!.push(item);
    });

    return {
      groupedEvents: Array.from(groups.entries()),
      totalCount: filtered.length,
      todayKey,
      yesterdayKey,
    };
  }, [events, selectedFilter]);

  return (
    <div className="flex flex-col lg:flex-row w-full h-full bg-bg">
      <div className="flex flex-col w-full gap-3.5 px-5 pt-7 lg:gap-5 lg:px-12 lg:py-10">
        {/* 페이지 제목 */}
        <div className="flex items-center">
          <div className="flex flex-col gap-0.5">
            <div className="text-sm text-sub">출입 · 침입</div>

            <div className="font-bold text-3xl text-[#1b2430]">기록</div>
          </div>
        </div>

        {/* 필터 */}
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center gap-2 overflow-x-auto">
            {filters.map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => setSelectedFilter(filter.value)}
                aria-pressed={selectedFilter === filter.value}
                className={`flex shrink-0 px-4 py-2 rounded-full text-sm ${
                  selectedFilter === filter.value
                    ? "bg-dark font-bold text-[#F3F1EA]"
                    : "bg-white border border-[#d5d1c6] text-[#1B2430]"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <div className="hidden lg:flex text-sm text-sub shrink-0">
            최근 7일 · {totalCount}건
          </div>
        </div>

        {/* 기록 목록 */}
        <div className="flex flex-col w-full lg:max-h-141 lg:rounded-2xl lg:bg-white lg:border lg:border-line">
          {/* 웹 테이블 헤더 */}
          <div className="hidden lg:flex w-full px-6 py-3 bg-[#F0EEE8] font-bold text-sm text-sub">
            <div className="w-[11%]">시각</div>
            <div className="w-[21%]">종류</div>
            <div className="w-[50%]">내용</div>
            <div className="w-[18%]">방법</div>
          </div>

          <div className="flex flex-col gap-5 lg:gap-0 lg:overflow-auto">
            {/* 로딩 */}
            {isEventsLoading ? (
              <div className="flex items-center justify-center py-16 text-sm text-sub">
                기록을 불러오는 중입니다...
              </div>
            ) : eventsError ? (
              /* 조회 오류 */
              <div
                role="alert"
                className="flex items-center justify-center py-16 text-sm text-alarm"
              >
                기록을 불러오지 못했습니다.
              </div>
            ) : groupedEvents.length > 0 ? (
              /* 기록 목록 */
              groupedEvents.map(([dateKey, items]) => (
                <div key={dateKey} className="flex flex-col gap-3 lg:gap-0">
                  {/* 날짜 */}
                  <div className="font-bold text-sm text-sub lg:px-6 lg:pt-3.5 lg:pb-1.5 lg:border-t lg:border-[#EFECE4]">
                    {formatDateLabel(dateKey, todayKey, yesterdayKey)}
                  </div>

                  {/* 웹 */}
                  <div className="hidden lg:flex flex-col">
                    {items.map(({ event, info }) => (
                      <TableRow
                        key={event.id}
                        time={formatTime(event.at)}
                        title={info.title}
                        description={info.description}
                        method={info.method}
                        status={info.status}
                      />
                    ))}
                  </div>

                  {/* 모바일 */}
                  <div className="flex lg:hidden flex-col px-4 bg-white rounded-2xl border border-line divide-y divide-line">
                    {items.map(({ event, info }) => (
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
              ))
            ) : (
              /* 빈 기록 */
              <div className="flex items-center justify-center py-16 text-sm text-sub">
                {selectedFilter === "ALL"
                  ? "최근 7일간 기록이 없습니다."
                  : "선택한 조건에 해당하는 기록이 없습니다."}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventsPage;
