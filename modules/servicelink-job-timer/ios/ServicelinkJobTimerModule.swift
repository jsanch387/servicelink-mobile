import ActivityKit
import ExpoModulesCore
import Foundation

public class ServicelinkJobTimerModule: Module {
  public func definition() -> ModuleDefinition {
    Name("ServicelinkJobTimer")

    Function("isAvailable") { () -> Bool in
      if #available(iOS 16.2, *) {
        return ActivityAuthorizationInfo().areActivitiesEnabled
      }
      return false
    }

    AsyncFunction("start") {
      (customerName: String, serviceName: String, startedAtMs: Double, statusLabel: String?) async -> Bool in
      if #available(iOS 16.2, *) {
        return await JobTimerActivityController.start(
          customerName: customerName,
          serviceName: serviceName,
          startedAtMs: startedAtMs,
          statusLabel: statusLabel
        )
      }
      return false
    }

    AsyncFunction("stop") { () async -> Bool in
      if #available(iOS 16.2, *) {
        await JobTimerActivityController.stop()
        return true
      }
      return false
    }
  }
}

@available(iOS 16.2, *)
enum JobTimerActivityController {
  @MainActor
  static func start(
    customerName: String,
    serviceName: String,
    startedAtMs: Double,
    statusLabel: String?
  ) async -> Bool {
    guard ActivityAuthorizationInfo().areActivitiesEnabled else {
      return false
    }

    let startedAt = Date(timeIntervalSince1970: startedAtMs / 1000)
    let trimmedStatus = (statusLabel ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
    let attributes = JobTimerAttributes(
      customerName: customerName.isEmpty ? "Customer" : customerName,
      startedAt: startedAt,
      statusLabel: trimmedStatus.isEmpty
        ? NSLocalizedString("job_timer_on_the_job", comment: "Live Activity status while a job is running")
        : trimmedStatus
    )
    let state = JobTimerAttributes.ContentState(
      serviceName: serviceName.isEmpty ? "Service" : serviceName
    )
    let content = ActivityContent(state: state, staleDate: nil, relevanceScore: 100)

    for activity in Activity<JobTimerAttributes>.activities {
      await activity.end(nil, dismissalPolicy: .immediate)
    }

    do {
      _ = try Activity.request(attributes: attributes, content: content, pushType: nil)
      return true
    } catch {
      print("[JobTimer] Live Activity failed: \(error.localizedDescription)")
      return false
    }
  }

  @MainActor
  static func stop() async {
    for activity in Activity<JobTimerAttributes>.activities {
      await activity.end(nil, dismissalPolicy: .immediate)
    }
  }
}
