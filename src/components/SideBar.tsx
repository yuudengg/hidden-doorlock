import { HomeIcon, LockIcon, SunIcon, TextAlignStart } from "lucide-react";
import { NavLink } from "react-router";
import { useDoorStore } from "../stores/doorStore";

const SideBar = () => {
  const menuItems = [
    {
      name: "홈",
      path: "/",
      icon: HomeIcon,
    },
    {
      name: "기록",
      path: "/events",
      icon: TextAlignStart,
    },
    {
      name: "설정",
      path: "/settings",
      icon: SunIcon,
    },
  ];

  const doorInfo = useDoorStore((state) => state.doorInfo);
  const isOnline = doorInfo?.online;

  return (
    <div className="hidden lg:flex flex-col w-60 h-dvh bg-dark gap-1.5 px-4 pt-7 pb-6">
      <div className="flex items-center gap-2.5 px-2 pb-6">
        <div className="flex w-9 h-9 items-center justify-center rounded-[10px] bg-brand">
          <LockIcon className="w-5 h-5 text-white" />
        </div>
        <div className="font-bold text-lg text-[#f3f1ea]">히든 도어락</div>
      </div>
      {menuItems.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          end={item.path === "/"}
          className={({ isActive }) =>
            `flex w-full items-center gap-3 px-3 py-2.75 rounded-[10px] transition-colors ${
              isActive ? "bg-[#2a3846]" : "hover:bg-[#263442]"
            }`
          }
        >
          {({ isActive }) => (
            <>
              <item.icon
                className={`w-5 h-5 ${
                  isActive ? "text-[#e08a4f]" : "text-[#a9b0b9]"
                }`}
              />
              <div
                className={`font-bold ${
                  isActive ? "text-white" : "text-[#a9b0b9]"
                }`}
              >
                {item.name}
              </div>
            </>
          )}
        </NavLink>
      ))}
      <div className="flex w-full h-140" />
      <div className="flex flex-col w-full gap-1 p-3.5 rounded-xl bg-[#223040]">
        <div className="flex items-center gap-2">
          <div
            className={`w-2 h-2 rounded-full ${
              isOnline === true
                ? "bg-[#4cb07a]"
                : isOnline === false
                  ? "bg-alarm"
                  : "bg-[#7d8794]"
            }`}
          />
          <div
            className={`text-[13px] ${
              isOnline === true
                ? "text-[#CFE8D8]"
                : isOnline === false
                  ? "text-[#f0aaa3]"
                  : "text-[#a9b0b9]"
            }`}
          >
            {isOnline === true
              ? "온라인 · 상시 연결"
              : isOnline === false
                ? "오프라인"
                : "연결 확인 중"}
          </div>
        </div>
        <div className="text-xs text-[#7d8794]">123@example.com</div>
      </div>
    </div>
  );
};

export default SideBar;
