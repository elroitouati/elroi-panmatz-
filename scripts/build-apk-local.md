# בניית APK מקומית (כשנגמרה מכסת הבניות של Expo)

`eas build` בענן מוגבל בתוכנית החינמית. `eas build --local` לא נספר במכסה ומשתמש באותה חתימה, ולכן ה-APK מותקן מעל הגרסה הקיימת.

דרישות: JDK 17, Android SDK (platform 34, build-tools 34.0.0, ndk 26.1.10909125, cmake 3.22.1), ו-`EXPO_TOKEN` בסביבה.

    ORG_GRADLE_PROJECT_reactNativeArchitectures=arm64-v8a,armeabi-v7a \
      npx eas-cli build -p android --profile preview --local --output panmatz.apk
    npx eas-cli upload --platform android --build-path panmatz.apk   # קישור להורדה

בסביבת ענן מאחורי פרוקסי:

- `JAVA_TOOL_OPTIONS` ו-`_JAVA_OPTIONS` חייבים להיות ריקים. Android מפרש את ההודעה שהם מדפיסים כשגיאה
  (`[CXX1210] No compatible library found`). מעבירים את הערכים ל-`org.gradle.jvmargs` ול-`systemProp.*` ב-`$GRADLE_USER_HOME/gradle.properties`.
- אם Maven Central מחזיר 404 לסירוגין: סקריפט ב-`$GRADLE_USER_HOME/init.d` שמחליף אותו ב-`https://maven-central.storage-download.googleapis.com/maven2`.
- בסיום מוחקים מתיקיית העבודה את `keystore-*` ואת `credentials.json`.
- לפני שמוסרים: `apksigner verify --print-certs` חייב להראות SHA-256 שמתחיל ב-`ce4754c9902e588c`.
