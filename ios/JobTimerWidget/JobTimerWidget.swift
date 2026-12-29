import ActivityKit
import SwiftUI
import WidgetKit

/// Keep this struct identical to `JobTimerAttributes` in the ServicelinkJobTimer Expo module.
struct JobTimerAttributes: ActivityAttributes {
  public struct ContentState: Codable, Hashable {
    var serviceName: String
  }

  var customerName: String
  var startedAt: Date
  var statusLabel: String
}

struct JobTimerLiveActivity: Widget {
  var body: some WidgetConfiguration {
    ActivityConfiguration(for: JobTimerAttributes.self) { context in
      JobTimerLockScreenView(context: context)
        .activityBackgroundTint(Color.black)
        .activitySystemActionForegroundColor(Color.white)
    } dynamicIsland: { context in
      DynamicIsland {
        DynamicIslandExpandedRegion(.leading) {
          VStack(alignment: .leading, spacing: 2) {
            Text(jobTimerStatusLabel(context.attributes.statusLabel))
              .font(.caption)
              .foregroundStyle(.white.opacity(0.6))
            Text(context.attributes.customerName)
              .font(.headline)
              .foregroundStyle(.white)
              .lineLimit(1)
          }
        }
        DynamicIslandExpandedRegion(.trailing) {
          JobTimerText(startedAt: context.attributes.startedAt)
            .font(.title3.weight(.semibold))
            .foregroundStyle(.white)
            .frame(maxWidth: 96, alignment: .trailing)
        }
        DynamicIslandExpandedRegion(.bottom) {
          Text(context.state.serviceName)
            .font(.subheadline)
            .foregroundStyle(.white.opacity(0.6))
            .lineLimit(1)
            .frame(maxWidth: .infinity, alignment: .leading)
        }
      } compactLeading: {
        Image(systemName: "timer")
          .font(.caption2.weight(.semibold))
          .foregroundStyle(.white)
      } compactTrailing: {
        JobTimerText(startedAt: context.attributes.startedAt)
          .font(.caption2.weight(.semibold))
          .foregroundStyle(.white)
          .frame(width: 56)
      } minimal: {
        Image(systemName: "timer")
          .foregroundStyle(.white)
      }
    }
  }
}

private struct JobTimerLockScreenView: View {
  let context: ActivityViewContext<JobTimerAttributes>

  var body: some View {
    HStack(alignment: .center, spacing: 12) {
      VStack(alignment: .leading, spacing: 2) {
        Text(jobTimerStatusLabel(context.attributes.statusLabel))
          .font(.caption)
          .foregroundStyle(.white.opacity(0.6))
        Text(context.attributes.customerName)
          .font(.headline)
          .foregroundStyle(.white)
          .lineLimit(1)
        Text(context.state.serviceName)
          .font(.subheadline)
          .foregroundStyle(.white.opacity(0.6))
          .lineLimit(1)
      }
      Spacer(minLength: 8)
      JobTimerText(startedAt: context.attributes.startedAt)
        .font(.title2.weight(.semibold))
        .foregroundStyle(.white)
    }
    .padding(16)
  }
}

private struct JobTimerText: View {
  let startedAt: Date

  var body: some View {
    Text(
      timerInterval: startedAt...startedAt.addingTimeInterval(24 * 60 * 60),
      countsDown: false
    )
    .monospacedDigit()
    .multilineTextAlignment(.trailing)
    .lineLimit(1)
    .minimumScaleFactor(0.7)
  }
}

private func jobTimerStatusLabel(_ statusLabel: String) -> String {
  let trimmed = statusLabel.trimmingCharacters(in: .whitespacesAndNewlines)
  if !trimmed.isEmpty {
    return trimmed
  }
  return NSLocalizedString("job_timer_on_the_job", comment: "Live Activity status while a job is running")
}

@main
struct JobTimerWidgetBundle: WidgetBundle {
  var body: some Widget {
    JobTimerLiveActivity()
  }
}
