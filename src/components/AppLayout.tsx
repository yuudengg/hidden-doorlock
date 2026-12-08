import { Outlet } from "react-router";
import SideBar from "./SideBar";
import BottomNav from "./BottomNav";
import { useDoorStore } from "../stores/doorStore";
import { useEffect } from "react";

import { subscribeDoorEvents, subscribeDoorStatus } from "../services/doorListener";

const AppLayout = () => {
  const setDoorInfo = useDoorStore((state) => state.setDoorInfo);
  const setEvents = useDoorStore((state) => state.setEvents);

  useEffect(() => {
    const unsubscribeStatus = subscribeDoorStatus(setDoorInfo);
    const unsubscribeEvents = subscribeDoorEvents(setEvents);

    return () => {
      unsubscribeStatus();
      unsubscribeEvents();
    };
  }, [setDoorInfo, setEvents]);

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
