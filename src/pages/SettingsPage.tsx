import { ChevronRight } from "lucide-react";
import Button from "../components/Button";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { signOut } from "firebase/auth";
import { auth } from "../lib/firebase";
import {
  subscribeNotificationSettings,
  updateBatteryAlertSetting,
} from "../services/notificationService";
import { registerFcmToken } from "../services/fcmService";

type ConnectionMode = "always" | "sleep";

const SettingsPage = () => {
  const navigate = useNavigate();

  const [connectionMode, setConnectionMode] =
    useState<ConnectionMode>("always");

  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [isKnockModalOpen, setIsKnockModalOpen] = useState(false);

  const [isToggleOn, setIsToggleOn] = useState<boolean | null>(null);
  const [isNotificationLoading, setIsNotificationLoading] = useState(false);
  const [notificationError, setNotificationError] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  const handlePasswordSubmit = () => {
    setPasswordError("");

    if (!/^\d{4}$/.test(newPassword)) {
      setPasswordError("비밀번호는 4자리 숫자여야 합니다.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("비밀번호가 일치하지 않습니다.");
      return;
    }

    alert("비밀번호가 성공적으로 변경되었습니다.");
    setNewPassword("");
    setConfirmPassword("");
    setIsPasswordModalOpen(false);
  };

  // 연결 모드 변경
  const handleModeChange = (mode: ConnectionMode) => {
    setConnectionMode(mode);
  };

  // 배터리 알림 토글

  useEffect(() => {
    setIsToggleOn(null);
    setNotificationError("");

    const unsubscribe = subscribeNotificationSettings(
      (settings) => {
        setIsToggleOn(settings.batteryAlertsEnabled);
        setNotificationError("");
      },
      (error) => {
        setIsToggleOn(null);
        setNotificationError(error.message);
      },
    );

    return () => {
      unsubscribe();
    };
  }, []);

  const handleToggle = async () => {
    if (isNotificationLoading || isToggleOn === null) return;

    setIsNotificationLoading(true);
    setNotificationError("");

    try {
      if (!isToggleOn) {
        // 알림 활성화 시 FCM 기기 등록
        await registerFcmToken();

        // 등록 성공 후 Firebase 설정 변경
        await updateBatteryAlertSetting(true);

        setIsToggleOn(true);
      } else {
        // 알림 비활성화
        await updateBatteryAlertSetting(false);

        setIsToggleOn(false);
      }
    } catch (error) {
      console.error("배터리 알림 설정 실패:", error);

      setNotificationError(
        error instanceof Error ? error.message : "알림 설정에 실패했습니다.",
      );
    } finally {
      setIsNotificationLoading(false);
    }
  };

  // 로그아웃
  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      await signOut(auth);
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("로그아웃 실패:", error);
      alert("로그아웃에 실패했습니다.");
      setIsLoggingOut(false);
    }
  };
  return (
    <div className="flex flex-col lg:flex-row w-full h-full bg-bg">
      <div className="flex flex-col w-full gap-3.5 px-5 pt-7 lg:gap-5 lg:px-12 lg:py-10">
        <div className="flex items-center">
          <div className="flex flex-col gap-0.5">
            <div className="text-sm text-sub">도어락 관리</div>
            <div className="font-bold text-3xl text-[#1b2430]">설정</div>
          </div>
        </div>
        <div className="flex flex-col lg:flex-row lg:grid-rows-2 w-full gap-6">
          <div className="flex flex-col w-full gap-5">
            <div className="flex flex-col w-full gap-3.5 px-6 py-5.5 rounded-2xl bg-white border border-line">
              <div className="flex w-full items-center justify-between">
                <div className="font-bold text-lg text-dark">노크 패턴</div>
                <div className="text-sm text-sub">4회 · 똑 – 똑똑 – 똑</div>
              </div>
              <div className="flex w-full px-6 py-5 rounded-xl bg-bg">
                <div className="flex w-4 h-4 rounded-full bg-brand" />
                <div className="w-16" />
                <div className="flex w-4 h-4 rounded-full bg-brand" />
                <div className="w-4" />
                <div className="flex w-4 h-4 rounded-full bg-brand" />
                <div className="w-16" />
                <div className="flex w-4 h-4 rounded-full bg-brand" />
              </div>
              <Button
                label="여기를 클릭해 새 패턴 녹음"
                onClick={() => setIsKnockModalOpen(true)}
              />
            </div>
            <div className="flex flex-col w-full gap-3.5 px-6 py-5.5 rounded-2xl bg-white border border-line">
              <div className="font-bold text-lg text-dark">연결 모드</div>
              <div className="flex w-full p-1 rounded-xl bg-[#f0eee8]">
                <button
                  type="button"
                  onClick={() => handleModeChange("always")}
                  className={`flex w-1/2 items-center justify-center py-2.5 rounded-[10px] text-sm transition-colors ${
                    connectionMode === "always"
                      ? "bg-white font-bold text-dark shadow-sm"
                      : "text-sub"
                  }`}
                >
                  상시 연결
                </button>

                <button
                  type="button"
                  onClick={() => handleModeChange("sleep")}
                  className={`flex w-1/2 items-center justify-center py-2.5 rounded-[10px] text-sm transition-colors ${
                    connectionMode === "sleep"
                      ? "bg-white font-bold text-dark shadow-sm"
                      : "text-sub"
                  }`}
                >
                  절전
                </button>
              </div>
              <div className="text-sm text-sub">
                {connectionMode === "always"
                  ? "상시 연결 모드에서는 원격 명령을 빠르게 처리해요."
                  : "절전 모드에서는 원격 명령이 최대 1분 늦어요."}
              </div>
            </div>
          </div>
          <div className="flex flex-col w-full h-fit rounded-2xl bg-white border border-line">
            <div className="flex w-full px-6 py-4.5 items-center justify-between">
              <div className="flex flex-col gap-0.5">
                <div className="font-bold text-dark">비밀번호 변경</div>
                <div className="text-sm text-sub">도어락 키패드 비밀번호</div>
              </div>
              <button
                type="button"
                onClick={() => setIsPasswordModalOpen(true)}
              >
                <ChevronRight className="text-[22px] text-[#8a8f97]" />
              </button>
            </div>
            <div className="flex flex-col gap-2 px-6 py-4.5 border-t border-line">
              <div className="flex w-full items-center justify-between">
                <div className="flex flex-col gap-0.5">
                  <div className="font-bold text-dark">배터리 부족 알림</div>
                  <div className="text-sm text-sub">20% 미만이면 푸시 알림</div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isToggleOn === true}
                  aria-label="배터리 부족 알림"
                  onClick={handleToggle}
                  disabled={isNotificationLoading || isToggleOn === null}
                  className={`flex items-center w-12 h-7 px-0.75 rounded-full transition-colors disabled:opacity-50 ${
                    isToggleOn ? "bg-ok justify-end" : "bg-sub justify-start"
                  }`}
                >
                  <div className="flex w-5.5 h-5.5 rounded-full bg-white shadow-sm" />
                </button>
              </div>
              {isNotificationLoading && (
                <div className="text-xs text-sub">알림 설정 변경 중...</div>
              )}
              {notificationError && (
                <div className="text-xs text-alarm">{notificationError}</div>
              )}
            </div>
            <div className="flex w-full px-6 py-4.5 items-center justify-between border-t border-line">
              <div className="hidden lg:flex flex-col gap-0.5">
                <div className="font-bold text-dark">계정</div>
                <div className="text-sm text-sub">
                  {auth.currentUser?.email ?? "로그인 정보 없음"}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsLogoutModalOpen(true)}
                className="lg:text-sm font-bold text-alarm cursor-pointer"
              >
                {isLoggingOut ? "로그아웃 중..." : "로그아웃"}
              </button>
            </div>
          </div>
        </div>
      </div>
      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-6 bg-black/40">
          <div className="flex flex-col w-full max-w-sm gap-5 p-6 rounded-2xl bg-white shadow-xl">
            <div className="flex flex-col gap-2">
              <div className="font-bold text-xl text-dark">비밀번호 변경</div>
              <div className="text-sm text-sub">
                새 도어락 비밀번호를 입력해 주세요.
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-bold text-dark">
                  새 비밀번호
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value.replace(/\D/g, ""));
                    setPasswordError("");
                  }}
                  placeholder="4자리 숫자"
                  className="w-full rounded-xl border border-line px-4 py-3 outline-none focus:border-brand"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-bold text-dark">
                  비밀번호 확인
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value.replace(/\D/g, ""));
                    setPasswordError("");
                  }}
                  placeholder="새 비밀번호 다시 입력"
                  className="w-full rounded-xl border border-line px-4 py-3 outline-none focus:border-brand"
                />
              </div>

              {passwordError && (
                <div className="text-sm text-alarm">{passwordError}</div>
              )}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsPasswordModalOpen(false);
                  setNewPassword("");
                  setConfirmPassword("");
                  setPasswordError("");
                }}
                className="flex flex-1 justify-center py-3 rounded-xl bg-[#f0eee8] font-bold text-dark cursor-pointer"
              >
                취소
              </button>

              <button
                type="button"
                onClick={handlePasswordSubmit}
                className="flex flex-1 justify-center py-3 rounded-xl bg-brand font-bold text-white cursor-pointer"
              >
                확인
              </button>
            </div>
          </div>
        </div>
      )}
      {isKnockModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-6 bg-black/40">
          <div className="flex flex-col w-full max-w-sm gap-5 p-6 rounded-2xl bg-white shadow-xl">
            <div className="flex flex-col items-center gap-3 py-3">
              <div className="flex w-16 h-16 items-center justify-center rounded-full bg-[#e8f6c2]">
                <div className="w-5 h-5 rounded-full bg-brand" />
              </div>

              <div className="font-bold text-xl text-dark">
                노크 패턴 녹음 중...
              </div>

              <div className="text-sm text-sub text-center">
                새로운 노크 패턴을 등록하는 화면입니다.
              </div>
            </div>

            <div className="rounded-xl bg-bg p-4 text-sm text-sub text-center">
              현재는 화면만 구현되어 있으며, 실제 노크 감지 및 패턴 등록 기능은
              연결되지 않았습니다.
            </div>

            <button
              type="button"
              onClick={() => setIsKnockModalOpen(false)}
              className="w-full py-3 rounded-xl bg-[#f0eee8] font-bold text-dark"
            >
              닫기
            </button>
          </div>
        </div>
      )}
      {isLogoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-6 bg-black/40">
          <div className="flex flex-col w-full max-w-sm gap-5 p-6 rounded-2xl bg-white shadow-xl">
            <div className="flex flex-col gap-2">
              <div className="font-bold text-xl text-dark">로그아웃</div>
              <div className="text-sm text-sub">
                정말 로그아웃하시겠어요?
                <br />
                다시 로그인해야 도어락을 관리할 수 있어요.
              </div>
            </div>

            <div className="flex w-full gap-2">
              <button
                type="button"
                onClick={() => setIsLogoutModalOpen(false)}
                className="flex flex-1 items-center justify-center py-3 rounded-xl bg-[#f0eee8] text-dark font-bold cursor-pointer"
              >
                취소
              </button>

              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="flex flex-1 items-center justify-center py-3 rounded-xl bg-alarm text-white font-bold cursor-pointer"
              >
                {isLoggingOut ? "로그아웃 중..." : "로그아웃"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsPage;
