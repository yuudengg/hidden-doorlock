import { HomeIcon, SunIcon, TextAlignStart } from "lucide-react";
import { NavLink } from "react-router";

const BottomNav = () => {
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

  return (
    <div className="fixed flex bottom-0 lg:hidden w-full h-18 items-center justify-between bg-white border-t border-line">
      {menuItems.map((item) => {
        const Icon = item.icon;

        return (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/"}
            className={({ isActive }) =>
              `flex flex-col w-full h-full items-center justify-center gap-1 transition-colors ${
                isActive ? "text-brand" : "text-sub"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon className="w-5.5 h-5.5" />
                <div
                  className={`font-bold text-xs ${
                    isActive ? "text-brand" : "text-sub"
                  }`}
                >
                  {item.name}
                </div>
              </>
            )}
          </NavLink>
        );
      })}
    </div>
  );
};

export default BottomNav;
