import { create } from "zustand";
import type { FirebaseDoorStatus, DoorEvent } from "../types/door";

interface DoorStore {
  // Firebase 데이터
  doorInfo: FirebaseDoorStatus | null;
  events: DoorEvent[];

  // 최초 데이터 로딩 상태
  isStatusLoading: boolean;
  isEventsLoading: boolean;

  // Firebase 조회 오류
  statusError: string | null;
  eventsError: string | null;

  // 데이터 변경
  setDoorInfo: (status: FirebaseDoorStatus | null) => void;
  setEvents: (events: DoorEvent[]) => void;

  // 로딩 상태 변경
  setStatusLoading: (loading: boolean) => void;
  setEventsLoading: (loading: boolean) => void;

  // 오류 상태 변경
  setStatusError: (error: string | null) => void;
  setEventsError: (error: string | null) => void;
}

export const useDoorStore = create<DoorStore>((set) => ({
  // 초기 데이터
  doorInfo: null,
  events: [],

  // 초기 로딩 상태
  isStatusLoading: true,
  isEventsLoading: true,

  // 초기 오류 상태
  statusError: null,
  eventsError: null,

  // 데이터 변경 함수
  setDoorInfo: (status) => set({ doorInfo: status }),
  setEvents: (events) => set({ events }),

  // 로딩 상태 변경 함수
  setStatusLoading: (loading) => set({ isStatusLoading: loading }),

  setEventsLoading: (loading) => set({ isEventsLoading: loading }),

  // 오류 상태 변경 함수
  setStatusError: (error) => set({ statusError: error }),

  setEventsError: (error) => set({ eventsError: error }),
}));
