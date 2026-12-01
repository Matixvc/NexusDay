warning: in the working copy of 'package.json', LF will be replaced by CRLF the next time Git touches it
[1mdiff --git a/package.json b/package.json[m
[1mindex 47c336e..a068210 100644[m
[1m--- a/package.json[m
[1m+++ b/package.json[m
[36m@@ -38,9 +38,11 @@[m
     "ios": "expo run:ios",[m
     "web": "expo start --web",[m
     "lint": "expo lint",[m
[31m-    "test": "node --test scripts/data-integrity-test.cjs && npm run test:theme && npm run test:visual-foundations && npm run test:daily-core-premium && npm run test:daily-experience-qa03 && npm run test:mvp-integration && npm run test:notes-calendar-premium && npm run test:settings-profile-premium && npm run test:settings-search && npm run test:calendar && npm run test:form-dismiss && npm run test:empty-state-actions && npm run test:form-validation && npm run test:keyboard-flow && npm run test:ux-consistency && npm run test:privacy && npm run test:premium && npm run test:home-premium && npm run test:notes-gestures && npm run test:backup && npm run test:reminders && npm run test:alarms && npm run test:widget && npm run test:day-widget && npm run test:calendar-widget && npm run test:widget-sync && npm run test:widget-responsive && npm run test:reduced-motion && npm run test:header-responsive && npm run test:routines && npm run test:u11 && npm run test:tutorial",[m
[32m+[m[32m    "test": "node --test scripts/data-integrity-test.cjs && npm run test:preferences && npm run test:theme && npm run test:visual-foundations && npm run test:visual-04 && npm run test:daily-core-premium && npm run test:daily-experience-qa03 && npm run test:mvp-integration && npm run test:notes-calendar-premium && npm run test:settings-profile-premium && npm run test:settings-search && npm run test:calendar && npm run test:form-dismiss && npm run test:empty-state-actions && npm run test:form-validation && npm run test:keyboard-flow && npm run test:ux-consistency && npm run test:privacy && npm run test:premium && npm run test:home-premium && npm run test:notes-gestures && npm run test:backup && npm run test:reminders && npm run test:alarms && npm run test:widget && npm run test:day-widget && npm run test:calendar-widget && npm run test:widget-sync && npm run test:widget-responsive && npm run test:reduced-motion && npm run test:header-responsive && npm run test:routines && npm run test:u11 && npm run test:tutorial",[m
[32m+[m[32m    "test:preferences": "node scripts/preference-persistence-test.cjs",[m
     "test:theme": "node scripts/theme-smoke-test.cjs && node scripts/theme-hydration-smoke-test.cjs",[m
     "test:visual-foundations": "node scripts/visual-foundations-smoke-test.cjs",[m
[32m+[m[32m    "test:visual-04": "node scripts/visual-04-polish-smoke-test.cjs",[m
     "test:daily-core-premium": "node scripts/daily-core-premium-smoke-test.cjs",[m
     "test:daily-experience-qa03": "node scripts/daily-experience-qa03-smoke-test.cjs",[m
     "test:mvp-integration": "node scripts/mvp-integration-smoke-test.cjs",[m
