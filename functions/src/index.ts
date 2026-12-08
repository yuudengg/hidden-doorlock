
import { initializeApp } from "firebase-admin/app";
import { getDatabase } from "firebase-admin/database";
import { getMessaging } from "firebase-admin/messaging";

import { setGlobalOptions } from "firebase-functions";
import { onValueWritten } from "firebase-functions/v2/database";

// Functions 실행 제한
setGlobalOptions({
  maxInstances: 1,
});

// Firebase Admin 초기화
initializeApp({
  databaseURL: "https://hidden-doorlock-default-rtdb.asia-southeast1.firebasedatabase.app",
});

const db = getDatabase();
const messaging = getMessaging();

// 배터리 부족 기준
const BATTERY_THRESHOLD = 20;

// 배터리 변경 감지
export const onBatteryLevelChanged = onValueWritten(
  {
    ref: "/door/status/battery",
    region: "asia-southeast1",
  },
  async (event) => {
    const before = Number(event.data.before.val());
    const after = Number(event.data.after.val());

    // 유효하지 않은 데이터 검사
    if (!Number.isFinite(after)) {
      return;
    }

    // 배터리가 20% 이상에서 20% 미만으로 내려간 경우만 감지
    if (
      !Number.isFinite(before) ||
      before < BATTERY_THRESHOLD ||
      after >= BATTERY_THRESHOLD
    ) {
      return;
    }

    // 같은 Firebase 이벤트의 중복 실행 방지
    const eventRef = db.ref(
      "door/notificationState/lastBatteryAlertEventId",
    );

    const claim = await eventRef.transaction((current) => {
      if (current === event.id) {
        return;
      }

      return event.id;
    });

    if (!claim.committed) {
      return;
    }

    // 알림 설정 조회
    const settingsSnapshot = await db
      .ref("door/notificationSettings")
      .get();

    // 등록된 FCM 토큰 조회
    const tokensSnapshot = await db
      .ref("door/notificationTokens")
      .get();

    if (!settingsSnapshot.exists() || !tokensSnapshot.exists()) {
      return;
    }

    const settings = settingsSnapshot.val();
    const tokenData = tokensSnapshot.val();

    // 전송할 토큰 수집
    const targets: {
      uid: string;
      key: string;
      token: string;
    }[] = [];

    for (const uid of Object.keys(settings)) {
      // 해당 사용자가 배터리 알림을 켰는지 확인
      if (settings[uid]?.batteryAlertsEnabled !== true) {
        continue;
      }

      const userTokens = tokenData[uid];

      if (!userTokens) {
        continue;
      }

      for (const [key, value] of Object.entries(userTokens)) {
        // 토큰은 문자열 또는 { token: "..." } 형태 지원
        const token =
          typeof value === "string"
            ? value
            : (value as { token?: string })?.token;

        if (token) {
          targets.push({ uid, key, token });
        }
      }
    }

    // 중복 토큰 제거
    const uniqueTargets = Array.from(
      new Map(
        targets.map((target) => [target.token, target]),
      ).values(),
    );

    if (uniqueTargets.length === 0) {
      return;
    }

    // FCM은 한 번에 최대 500개 토큰까지 전송 가능
    for (let i = 0; i < uniqueTargets.length; i += 500) {
      const batch = uniqueTargets.slice(i, i + 500);

      const response = await messaging.sendEachForMulticast({
        tokens: batch.map((target) => target.token),

        notification: {
          title: "히든 도어락 - 배터리 부족",
          body: `도어락 배터리가 ${after}% 남았습니다. 배터리를 교체해 주세요.`,
        },

        data: {
          type: "BATTERY_LOW",
          batteryLevel: String(after),
        },

        webpush: {
          notification: {
            title: "히든 도어락 - 배터리 부족",
            body: `도어락 배터리가 ${after}% 남았습니다. 배터리를 교체해 주세요.`,
            icon: "/favicon.ico",
          },
          fcmOptions: {
            link: "/",
          },
        },
      });

      // 만료되거나 잘못된 토큰 정리
      const invalidCodes = [
        "messaging/invalid-registration-token",
        "messaging/registration-token-not-registered",
      ];

      const removals = response.responses
        .map((result, index) => {
          if (
            !result.success &&
            invalidCodes.includes(result.error?.code ?? "")
          ) {
            const target = batch[index];

            return db
              .ref(
                `door/notificationTokens/${target.uid}/${target.key}`,
              )
              .remove();
          }

          return null;
        })
        .filter((item) => item !== null);

      await Promise.all(removals);

      console.log(
        `배터리 부족 알림 전송 결과: ${response.successCount} 성공, ${response.failureCount} 실패`,
      );
    }
  },
);
