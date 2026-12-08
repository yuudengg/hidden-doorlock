import { Outlet } from "react-router";
import { useEffect } from "react";

import SideBar from "./SideBar";
import BottomNav from "./BottomNav";

import { useDoorStore } from "../stores/doorStore";

import {
  subscribeDoorEvents,
  subscribeDoorStatus,
} from "../services/doorListener";

const AppLayout = () => {
  const setDoorInfo = useDoorStore((state) => state.setDoorInfo);
  const setEvents = useDoorStore((state) => state.setEvents);

  const setStatusLoading = useDoorStore((state) => state.setStatusLoading);

  const setEventsLoading = useDoorStore((state) => state.setEventsLoading);

  const setStatusError = useDoorStore((state) => state.setStatusError);

  const setEventsError = useDoorStore((state) => state.setEventsError);

  useEffect(() => {
    setStatusLoading(true);
    setEventsLoading(true);

    setStatusError(null);
    setEventsError(null);

    const unsubscribeStatus = subscribeDoorStatus(
      (status) => {
        setDoorInfo(status);
        setStatusLoading(false);
        setStatusError(null);
      },
      (error) => {
        setStatusLoading(false);
        setStatusError(error.message);
      },
    );

    const unsubscribeEvents = subscribeDoorEvents(
      (events) => {
        setEvents(events);
        setEventsLoading(false);
        setEventsError(null);
      },
      (error) => {
        setEventsLoading(false);
        setEventsError(error.message);
      },
    );

    return () => {
      unsubscribeStatus();
      unsubscribeEvents();
    };
  }, [
    setDoorInfo,
    setEvents,
    setStatusLoading,
    setEventsLoading,
    setStatusError,
    setEventsError,
  ]);

  return (
    <div className="min-h-dvh bg-bg lg:flex">
      <SideBar />

      <main className="flex-1 min-w-0 pb-20 lg:pb-0">
        <Outlet />
      </main>

      <BottomNav />
    </div>
  );
};

export default AppLayout;
