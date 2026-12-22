import type {
  MentorSessionItem,
  SessionRangeTabOption,
} from "@/types/dashboard/mentor/sessions";

export const MY_SESSIONS_TABS: SessionRangeTabOption[] = [
  { key: "this_week", label: "This week" },
  { key: "next_week", label: "Next week" },
  { key: "past", label: "Past" },
];

export const MENTOR_SESSIONS_BY_RANGE: Record<
  SessionRangeTabOption["key"],
  MentorSessionItem[]
> = {
  this_week: [
    {
      id: "sat-28-cohort",
      dayLabel: "Sat 28",
      title: "Frontend cohort",
      scheduleMeta: "9:00 AM – 1:00 PM, Studio A",
      attendanceSummary: "8 of 8 attended",
      status: "done",
      accent: "purple",
      recordingTo: "/mentor/recordings?session=sat-28-cohort",
    },
    {
      id: "sat-28-office",
      dayLabel: "Sat 28",
      title: "Office hours",
      scheduleMeta: "2:00 PM – 4:00 PM, Mentor desks",
      attendanceSummary: "3 students joined",
      status: "done",
      accent: "pink",
      recordingTo: "/mentor/recordings?session=sat-28-office",
    },
    {
      id: "sun-29-cohort",
      dayLabel: "Sun 29",
      title: "Frontend cohort",
      scheduleMeta: "9:00 AM – 1:00 PM, Studio A",
      attendanceSummary: "7 of 8 attended",
      status: "done",
      accent: "purple",
      recordingTo: "/mentor/recordings?session=sun-29-cohort",
    },
    {
      id: "tue-1-cohort",
      dayLabel: "Tue 1",
      title: "Frontend cohort",
      scheduleMeta: "6:00 PM – 10:00 PM, Studio A",
      attendanceSummary: "8 expected",
      status: "today",
      accent: "purple",
      joinTo: "/mentor/virtual-office?session=tue-1-cohort",
    },
    {
      id: "wed-2-review",
      dayLabel: "Wed 2",
      title: "Project review",
      scheduleMeta: "6:00 PM – 8:00 PM, Focus room",
      attendanceSummary: "4 expected",
      status: "upcoming",
      accent: "amber",
      detailsTo: "/mentor/virtual-office?session=wed-2-review",
    },
    {
      id: "thu-3-cohort",
      dayLabel: "Thu 3",
      title: "Frontend cohort",
      scheduleMeta: "6:00 PM – 10:00 PM, Studio A",
      attendanceSummary: "8 expected",
      status: "upcoming",
      accent: "purple",
      detailsTo: "/mentor/virtual-office?session=thu-3-cohort",
    },
  ],
  next_week: [],
  past: [],
};