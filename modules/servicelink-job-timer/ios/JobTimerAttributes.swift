import ActivityKit
import Foundation

/// Keep this struct identical to `JobTimerAttributes` in `ios/JobTimerWidget/JobTimerWidget.swift`.
/// ActivityKit matches the app and the widget by the type name and encoded fields.
public struct JobTimerAttributes: ActivityAttributes {
  public struct ContentState: Codable, Hashable {
    var serviceName: String

    public init(serviceName: String) {
      self.serviceName = serviceName
    }
  }

  var customerName: String
  var startedAt: Date

  public init(customerName: String, startedAt: Date) {
    self.customerName = customerName
    self.startedAt = startedAt
  }
}
