import ExpoModulesCore
import UIKit
import ActivityKit

#if canImport(ProximityReader)
import ProximityReader
#endif

public class ServicelinkTapToPayEducationModule: Module {
  public func definition() -> ModuleDefinition {
    Name("ServicelinkTapToPayEducation")

    Function("isAvailableAsync") { () -> Bool in
      #if canImport(ProximityReader)
      if #available(iOS 18.0, *) {
        return true
      }
      #endif
      return false
    }

    AsyncFunction("presentHowToTapAsync") { (promise: Promise) in
      #if canImport(ProximityReader)
      guard #available(iOS 18.0, *) else {
        promise.reject("ERR_UNAVAILABLE", "Tap to Pay education requires iOS 18 or later.")
        return
      }

      DispatchQueue.main.async {
        guard let topViewController = Self.topViewController() else {
          promise.reject("ERR_NO_VIEW_CONTROLLER", "Could not find a view controller to present from.")
          return
        }

        Task { @MainActor in
          do {
            let discovery = ProximityReaderDiscovery()
            let content = try await discovery.content(for: .payment(.howToTap))
            try await discovery.presentContent(content, from: topViewController)
            promise.resolve(nil)
          } catch {
            promise.reject("ERR_PRESENT_FAILED", error.localizedDescription)
          }
        }
      }
      #else
      promise.reject("ERR_UNAVAILABLE", "ProximityReader framework is not available in this build.")
      #endif
    }
    .runOnQueue(.main)

    Function("isJobTimerAvailable") { () -> Bool in
      if #available(iOS 16.2, *) {
        return ActivityAuthorizationInfo().areActivitiesEnabled
      }
      return false
    }

    AsyncFunction("startJobTimer") {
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

    AsyncFunction("stopJobTimer") { () async -> Bool in
      if #available(iOS 16.2, *) {
        await JobTimerActivityController.stop()
        return true
      }
      return false
    }
  }

  private static func topViewController() -> UIViewController? {
    let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
    let activeScene =
      scenes.first(where: { $0.activationState == .foregroundActive }) ?? scenes.first
    guard let window = activeScene?.windows.first(where: { $0.isKeyWindow }) else {
      return nil
    }

    var top = window.rootViewController
    while let presented = top?.presentedViewController {
      top = presented
    }
    return top
  }
}

/// Keep this struct identical to `JobTimerAttributes` in `ios/JobTimerWidget/JobTimerWidget.swift`.
public struct JobTimerAttributes: ActivityAttributes {
  public struct ContentState: Codable, Hashable {
    var serviceName: String

    public init(serviceName: String) {
      self.serviceName = serviceName
    }
  }

  var customerName: String
  var startedAt: Date
  var statusLabel: String

  public init(customerName: String, startedAt: Date, statusLabel: String) {
    self.customerName = customerName
    self.startedAt = startedAt
    self.statusLabel = statusLabel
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
      print("[JobTimer] Live Activities are turned off")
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
