const { AndroidConfig, withAndroidManifest, withDangerousMod } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

const TASK_NAME = 'NexusWidgetAction';
const SERVICE_NAME = 'NexusWidgetActionService';
const ACTION = 'expo.modules.widgets.ACTION_WIDGET_INTERACTION';
const SOURCE_EXTRA = 'expo.modules.widgets.extra.SOURCE';
const TARGET_EXTRA = 'expo.modules.widgets.extra.TARGET';

function serviceSource(androidPackage) {
  return `package ${androidPackage}

import android.content.Intent
import android.os.Bundle
import com.facebook.react.HeadlessJsTaskService
import com.facebook.react.bridge.Arguments
import com.facebook.react.jstasks.HeadlessJsTaskConfig
import com.facebook.react.jstasks.LinearCountingRetryPolicy

class ${SERVICE_NAME} : HeadlessJsTaskService() {
  override fun getTaskConfig(intent: Intent?): HeadlessJsTaskConfig? {
    val extras = intent?.extras ?: return null
    val target = extras.getString("${TARGET_EXTRA}") ?: return null
    val source = extras.getString("${SOURCE_EXTRA}") ?: return null
    if (!target.startsWith("nex1|")) return null
    val taskData = Bundle().apply {
      putString("source", source)
      putString("target", target)
      putDouble("timestamp", extras.getDouble("timestamp", System.currentTimeMillis().toDouble()))
    }
    return HeadlessJsTaskConfig(
      "${TASK_NAME}",
      Arguments.fromBundle(taskData),
      20000,
      true,
      LinearCountingRetryPolicy(2, 1000)
    )
  }
}
`;
}

function patchProvider(source) {
  if (source.includes(`${SERVICE_NAME}::class.java`)) return source;
  const classMatch = /class (\w+WidgetProvider) : ExpoWidgetsAppWidgetProvider\(([^\n]+)\)\s*$/m;
  const match = source.match(classMatch);
  if (!match) throw new Error('NEX-WIDGETS-07C: unsupported expo-widgets provider template');
  const replacement = `class ${match[1]} : ExpoWidgetsAppWidgetProvider(${match[2]}) {
  override fun onReceive(context: android.content.Context, intent: android.content.Intent) {
    if (intent.action == "${ACTION}") {
      val source = intent.getStringExtra("${SOURCE_EXTRA}")
      val target = intent.getStringExtra("${TARGET_EXTRA}")
      if (target?.startsWith("nexopen|") == true) {
        val parts = target.split("|")
        val destination = parts.getOrNull(1)?.replace(Regex("[^a-z-]"), "") ?: ""
        val identifier = parts.getOrNull(2)?.replace(Regex("[^A-Za-z0-9._:-]"), "") ?: ""
        val uri = android.net.Uri.parse("nexusday://widget/" + destination + "/" + identifier)
        val launch = android.content.Intent(android.content.Intent.ACTION_VIEW, uri)
          .setPackage(context.packageName)
          .addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK or android.content.Intent.FLAG_ACTIVITY_CLEAR_TOP)
        context.startActivity(launch)
        return
      }
      if (source != null && target?.startsWith("nex1|") == true) {
        val service = android.content.Intent(context, ${SERVICE_NAME}::class.java)
          .putExtra("${SOURCE_EXTRA}", source)
          .putExtra("${TARGET_EXTRA}", target)
          .putExtra("timestamp", System.currentTimeMillis().toDouble())
        context.startService(service)
        com.facebook.react.HeadlessJsTaskService.acquireWakeLockNow(context)
      }
    }
    super.onReceive(context, intent)
  }
}`;
  return source.replace(classMatch, replacement);
}

function withManifest(config) {
  return withAndroidManifest(config, (next) => {
    const application = AndroidConfig.Manifest.getMainApplicationOrThrow(next.modResults);
    application.service = application.service || [];
    const name = `.${SERVICE_NAME}`;
    if (!application.service.some((item) => item.$?.['android:name'] === name)) {
      application.service.push({ $: { 'android:name': name, 'android:exported': 'false' } });
    }
    return next;
  });
}

function withSources(config) {
  return withDangerousMod(config, ['android', async (next) => {
    const androidPackage = AndroidConfig.Package.getPackage(next);
    if (!androidPackage) throw new Error('NEX-WIDGETS-07C: android.package is required');
    const packageDir = path.join(next.modRequest.platformProjectRoot, 'app/src/main/java', ...androidPackage.split('.'));
    fs.mkdirSync(packageDir, { recursive: true });
    fs.writeFileSync(path.join(packageDir, `${SERVICE_NAME}.kt`), serviceSource(androidPackage));
    for (const file of fs.readdirSync(packageDir).filter((name) => name.endsWith('WidgetProvider.kt'))) {
      const target = path.join(packageDir, file);
      fs.writeFileSync(target, patchProvider(fs.readFileSync(target, 'utf8')));
    }
    return next;
  }]);
}

module.exports = function withNexusWidgetHeadlessActions(config) {
  return withSources(withManifest(config));
};

module.exports.patchProvider = patchProvider;
module.exports.serviceSource = serviceSource;
