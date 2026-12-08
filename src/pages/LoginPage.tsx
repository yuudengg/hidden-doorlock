import { LockIcon } from "lucide-react";
import Button from "../components/Button";
import { useNavigate } from "react-router";
import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../lib/firebase";

const inputClass =
  "w-full rounded-xl border px-4 py-3 outline-none transition " +
  "border-[#33465A] bg-[#223040] text-[#F3F1EA] placeholder:text-[#7D8794] " +
  "hover:border-[#4A6078] focus:border-[#E08A4F] focus:ring-3 focus:ring-[#E08A4F]/20 " +
  "lg:border-[#D5D1C6] lg:bg-white lg:text-[#1B2430] lg:placeholder:text-[#8A8F97] " +
  "lg:hover:border-[#B3AEA2] lg:focus:border-brand lg:focus:ring-brand/20";

const labelClass = "text-sm text-[#A9B0B9] lg:text-sub";

const LoginPage = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");

    if (!email.trim() || !password) {
      setError("이메일과 비밀번호를 입력해주세요.");
      return;
    }

    try {
      setIsLoading(true);
      await signInWithEmailAndPassword(auth, email.trim(), password);

      navigate("/", { replace: true });
    } catch {
      setError("이메일 또는 비밀번호가 올바르지 않습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex w-full min-h-dvh items-center justify-center bg-dark px-7 lg:bg-bg lg:gap-35">
      <form onSubmit={handleLogin} className="flex flex-col w-95 gap-3.5">
        <div className="flex flex-col items-center gap-3 pb-4 text-center lg:hidden">
          <div className="flex h-18 w-18 items-center justify-center rounded-[20px] bg-brand">
            <LockIcon className="h-8.5 w-8.5 text-white" />
          </div>
          <h1 className="text-[28px] font-bold text-[#F3F1EA]">히든 도어락</h1>
          <p className="text-[15px] text-[#A9B0B9]">
            어디서든 문 상태를 확인하고
            <br />
            원격으로 제어하세요
          </p>
        </div>
        <div className="hidden lg:flex items-center gap-2.5 pb-5">
          <div className="flex w-9 h-9 bg-brand rounded-[10px] items-center justify-center">
            <LockIcon className="w-5 h-5 text-white" />
          </div>
          <div className="font-bold text-lg text-[#1B2430]">히든 도어락</div>
        </div>
        <div className="hidden lg:flex flex-col gap-1.5 pb-3">
          <div className="font-bold text-4xl text-[#1B2430]">다시 오셨네요</div>
          <div className="text-sub">로그인하고 현관 상태를 확인하세요</div>
        </div>
        <div className="flex flex-col gap-1.5">
          <div className={labelClass}>이메일</div>
          <input
            className={inputClass}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <div className={labelClass}>비밀번호</div>
          <input
            type="password"
            className={inputClass}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
          {error && <div className="text-alarm">{error}</div>}
        </div>
        <Button
          label={isLoading ? "로그인 중..." : "로그인"}
          type="submit"
          disabled={isLoading}
        />
        <div className="text-sm text-[#8A8F97]">
          등록된 사용자만 로그인할 수 있어요
        </div>
      </form>
      <div className="lg:flex flex-col hidden gap-3.5 p-8 rounded-[28px] bg-dark rotate-3">
        <div className="flex items-center justify-between">
          <div className="flex w-13 h-13 items-center justify-center rounded-[14px] bg-[#2A3846]">
            <LockIcon className="w-7 h-7 text-white" />
          </div>
          <div className="flex items-center justify-center px-3 py-1.5 gap-1.5 bg-[#1F3A2C] rounded-full">
            <div className="w-2 h-2 rounded-full bg-[#4CB07A]" />
            <div className="text-xs text-[#CFE8D8]">온라인</div>
          </div>
        </div>
        <div className="font-bold text-[44px] text-white">잠김</div>
        <div className="flex items-center gap-1.5 text-[#A9B0B9]">
          <div>우리 집 현관</div>
          <div className="w-0.5 h-0.5 rounded-full bg-[#A9B0B9]" />
          <div>14:32 자동 잠금</div>
        </div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col w-43 p-4 gap-1 rounded-[14px] bg-[#223040]">
            <div className="text-xs text-[#A9B0B9]">배터리</div>
            <div className="font-bold text-lg text-white">72%</div>
          </div>
          <div className="flex flex-col w-43 p-4 gap-1 rounded-[14px] bg-[#223040]">
            <div className="text-xs text-[#A9B0B9]">문 앞</div>
            <div className="font-bold text-lg text-white">사람 없음</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
