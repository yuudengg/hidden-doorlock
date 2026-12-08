import { create } from "zustand";
import type { FirebaseDoorStatus, DoorEvent } from "../types/door";

interface DoorStore {
  doorInfo: FirebaseDoorStatus | null;
  events: DoorEvent[];
  setDoorInfo: (status: FirebaseDoorStatus | null) => void;
  setEvents: (events: DoorEvent[]) => void;
}

export const useDoorStore = create<DoorStore>((set) => ({
  doorInfo: null,
  events: [],

  setDoorInfo: (status) => set({ doorInfo: status }),
  setEvents: (events) => set({ events }),
}));
