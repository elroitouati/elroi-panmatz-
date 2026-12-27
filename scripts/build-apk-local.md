# בניית APK מקומית (כשנגמרה מכסת הבניות של Expo)

`eas build` בענן מוגבל בתוכנית החינמית. `eas build --local` לא נספר במכסה ומשתמש באותה חתימה, ולכן ה-APK מותקן מעל הגרסה הקיימת.

דרישות: JDK 17, Android SDK (platform 34, build-tools 34.0.0, ndk 26.1.10909125, cmake 3.22.1), ו-`EXPO_TOKEN` בסביבה.

    ORG_GRADLE_PROJECT_reactNativeArchitectures=arm64-v8a,armeabi-v7a \
      npx eas-cli build -p android --profile preview --local --output panmatz.apk
    npx eas-cli upload --platform android --build-path panmatz.apk   # קישור להורדה

בסביבת ענן מאחורי פרוקסי:

- `JAVA_TOOL_OPTIONS` ו-`_JAVA_OPTIONS` חייבים להיות ריקים. Android מפרש את ההודעה שהם מדפיסים כשגיאה
  (`[CXX1210] No compatible library found`). מעבירים את הערכים ל-`org.gradle.jvmargs` ול-`systemProp.*` ב-`$GRADLE_USER_HOME/gradle.properties`.
- אם Maven Central מחזיר 404 או 429: מעתיקים את `scripts/gradle-mirror.init.gradle` ל-`$GRADLE_USER_HOME/init.d/mirror.gradle`.
- כלי הבנייה נמחקים כשסביבת הענן מוחלפת. JDK 17 מ-Adoptium, ואת ה-SDK מתקינים עם `sdkmanager`.
- בסיום מוחקים מתיקיית העבודה את `keystore-*` ואת `credentials.json`.
- לפני שמוסרים: `apksigner verify --print-certs` חייב להראות SHA-256 שמתחיל ב-`ce4754c9902e588c`.
