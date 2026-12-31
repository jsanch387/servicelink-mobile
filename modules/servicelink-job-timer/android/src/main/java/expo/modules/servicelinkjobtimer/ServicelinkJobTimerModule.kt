package expo.modules.servicelinkjobtimer

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

private const val CHANNEL_ID = "job-timer"
private const val NOTIFICATION_ID = 48120

class ServicelinkJobTimerModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("ServicelinkJobTimer")

    Function("isAvailable") {
      true
    }

    AsyncFunction("start") { customerName: String, serviceName: String, startedAtMs: Double, statusLabel: String? ->
      val context = appContext.reactContext ?: return@AsyncFunction false
      JobTimerNotification.start(
        context,
        customerName,
        serviceName,
        startedAtMs.toLong(),
        statusLabel,
      )
    }

    AsyncFunction("stop") {
      val context = appContext.reactContext ?: return@AsyncFunction false
      JobTimerNotification.stop(context)
      true
    }
  }
}

private object JobTimerNotification {
  fun start(
    context: Context,
    customerName: String,
    serviceName: String,
    startedAtMs: Long,
    statusLabel: String?,
  ): Boolean {
    if (Build.VERSION.SDK_INT >= 33) {
      val granted =
        context.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) ==
          PackageManager.PERMISSION_GRANTED
      if (!granted) {
        return false
      }
    }

    val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      val channel =
        NotificationChannel(
            CHANNEL_ID,
            context.getString(R.string.job_timer_channel_name),
            NotificationManager.IMPORTANCE_LOW,
          )
          .apply {
            description = context.getString(R.string.job_timer_channel_description)
            setShowBadge(false)
          }
      manager.createNotificationChannel(channel)
    }

    val iconId = context.resources.getIdentifier("notification_icon", "drawable", context.packageName)
    val smallIcon = if (iconId != 0) iconId else android.R.drawable.stat_notify_more
    val title = customerName.ifBlank { context.getString(R.string.job_timer_customer) }
    val body = serviceName.ifBlank { context.getString(R.string.job_timer_service) }
    val subText =
      statusLabel?.trim().orEmpty().ifBlank { context.getString(R.string.job_timer_on_the_job) }
    val notification =
      Notification.Builder(context, CHANNEL_ID)
        .setSmallIcon(smallIcon)
        .setContentTitle(title)
        .setContentText(body)
        .setSubText(subText)
        .setWhen(startedAtMs)
        .setShowWhen(true)
        .setUsesChronometer(true)
        .setOngoing(true)
        .setOnlyAlertOnce(true)
        .setVisibility(Notification.VISIBILITY_PUBLIC)
        .setCategory(Notification.CATEGORY_PROGRESS)
        .setContentIntent(openAppIntent(context))
        .build()

    manager.notify(NOTIFICATION_ID, notification)
    return true
  }

  fun stop(context: Context) {
    val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
    manager.cancel(NOTIFICATION_ID)
  }

  private fun openAppIntent(context: Context): PendingIntent? {
    val launch = context.packageManager.getLaunchIntentForPackage(context.packageName) ?: return null
    launch.flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
    val flags = PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
    return PendingIntent.getActivity(context, 0, launch, flags)
  }
}
