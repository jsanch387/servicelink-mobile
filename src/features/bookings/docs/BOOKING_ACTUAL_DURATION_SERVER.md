# Server task: save the actual job duration

Mobile is **not wired yet**. Do not change the mobile app. Do not require any new field on the request body. The phone keeps posting the same actions.

Project: `qailotbnrtwyzhbwufvk` (`public.bookings`).

The columns are on `public.bookings` and the server stamps them. Mobile reads `actual_duration_seconds` for history and detail. Action bodies stay unchanged. The SQL below is the record of that migration (safe to run twice).

## 1. Add the columns

Run this on `public.bookings`. Source copy: `docs/sql/booking_actual_duration.sql` in the mobile repo.

```sql
alter table public.bookings
  add column if not exists job_started_at timestamptz,
  add column if not exists job_finished_at timestamptz,
  add column if not exists actual_duration_seconds integer;

comment on column public.bookings.job_started_at is
  'Server clock when job_started succeeds. Actual visit start, not the scheduled start.';

comment on column public.bookings.job_finished_at is
  'Server clock when work_finished succeeds (Done or Skip). When the job clock stops.';

comment on column public.bookings.actual_duration_seconds is
  'Whole seconds from job_started_at to job_finished_at, frozen when job_completed succeeds. Null if either timestamp is missing.';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'bookings_actual_duration_seconds_check'
      and conrelid = 'public.bookings'::regclass
  ) then
    alter table public.bookings
      add constraint bookings_actual_duration_seconds_check
      check (actual_duration_seconds is null or actual_duration_seconds >= 0);
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'bookings_job_finished_after_started_check'
      and conrelid = 'public.bookings'::regclass
  ) then
    alter table public.bookings
      add constraint bookings_job_finished_after_started_check
      check (
        job_finished_at is null
        or job_started_at is null
        or job_finished_at >= job_started_at
      );
  end if;
end $$;
```

Leave `bookings.duration_minutes` alone. That column is the booked length. History reads `actual_duration_seconds`.

`actual_duration_seconds` is a normal integer. A few hours fit (`3:05:09` is `11109`). Do not store this in minutes, and do not change the type to numeric.

## 2. Who writes the values

The server clock writes them. Ignore any duration or timestamp the client might send. Use `now()` on the update that already succeeds. Do not overwrite a value that is already set.

| Action          | When the row actually changes                                    | Write                                                                                                              |
| --------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `job_started`   | `job_status` moves to `in_progress`                              | `job_started_at = now()` only if it is null                                                                        |
| `work_finished` | `work_handoff_status` moves from null to `notified` or `skipped` | `job_finished_at = now()` only if it is null. Done and Skip both count.                                            |
| `job_completed` | `status` and `job_status` move to `completed`                    | `actual_duration_seconds` = whole seconds between the two timestamps, only if it is null and both timestamps exist |

If `job_started_at` or `job_finished_at` is missing at complete, leave `actual_duration_seconds` null. Do not invent a duration.

Duplicate calls already return success without a second SMS. They must also leave these three columns unchanged.

Mark complete can happen long after Done or Skip. The duration is the span from slide-to-start until Done/Skip, not the time spent on the invoice screen.

## 3. Where to change it

- `job_started`: `src/app/api/availability/bookings/[id]/actions/route.ts`, in the update that sets `job_status: config.jobStatus`. Only `job_started` should stamp `job_started_at`. `on_the_way` must not.
- `work_finished`: `src/features/availability/booking/server/handleWorkFinishedAction.ts`, in the update that sets `work_handoff_status`.
- `job_completed`: `src/features/availability/booking/server/persistJobCompletedTransaction.ts`, in `markBookingCompleted`, using the timestamps already stored on the row.

Compute the seconds in Postgres, for example `floor(extract(epoch from (job_finished_at - job_started_at)))::integer`, and only when `job_finished_at >= job_started_at`.

Request bodies stay as they are today:

- `job_started`: `{ "action": "job_started" }`
- `work_finished`: `{ "action": "work_finished", "notify": true | false }`
- `job_completed`: existing fees / payment / tip body. No duration field.

Existing success JSON can stay. Adding `jobStartedAt`, `jobFinishedAt`, and `actualDurationSeconds` is fine. Mobile ignores unknown fields until it is wired.

## 4. Tests

Cover:

- `job_started` sets `job_started_at` and leaves `duration_minutes` unchanged.
- A second `job_started` does not move `job_started_at`.
- Done and Skip each set `job_finished_at` once.
- `job_completed` stores the second difference, including a multi-hour span (more than 3600 seconds).
- `job_completed` leaves `actual_duration_seconds` null when either timestamp is missing.
- A second `job_completed` does not recompute the duration.

Do not change the mobile repo in this task.
