import { Accordion } from "@base-ui/react/accordion";
import { Popover } from "@base-ui/react/popover";
import {
  DATE_PATTERNS,
  formatDateInput,
  formatIsoTimestamp,
} from "@survey-form/lib/date";
import {
  Button,
  Card,
  Icon,
  LoadingState,
  Typography,
  cn,
} from "@survey-form/ui";
import { Activity, useState } from "react";
import { PageLayout } from "../../../components/page-layout";
import { useAlarmHistory } from "../hooks/use-alarm-history";
import type { HistoryEntry } from "../types/alarm-history";
import { EmptyHistoryState } from "./empty-history-state";
import { HistoryCalendar } from "./history-calendar";

export interface HistoryWindowProps {
  initialEntries?: HistoryEntry[];
}

/** Read-only date-wise linear timeline of recorded alarm responses with single-open accordion notes. */
export function HistoryWindow({ initialEntries }: HistoryWindowProps) {
  const {
    groups,
    isLoading,
    error,
    markedDates,
    selectedDate,
    setSelectedDate,
  } = useAlarmHistory(initialEntries);
  const [calendarPopoverOpen, setCalendarPopoverOpen] = useState(false);

  const selectedDateLabel = selectedDate
    ? formatDateInput(
        selectedDate,
        DATE_PATTERNS.DISPLAY_DATE,
        DATE_PATTERNS.DATE_ISO,
      )
    : null;

  return (
    <PageLayout.Root>
      <PageLayout.Header>
        <PageLayout.Title>History</PageLayout.Title>

        <Activity mode={!isLoading ? "visible" : "hidden"}>
          <div className="lg:hidden">
            <Popover.Root
              open={calendarPopoverOpen}
              onOpenChange={setCalendarPopoverOpen}
            >
              <Popover.Trigger
                render={
                  <Button.Root
                    type="button"
                    variant="tonal"
                    size="sm"
                    aria-label="Filter history by date"
                  >
                    <Button.Icon name="calendar" size="sm" />
                    <Button.Label>
                      {selectedDateLabel ?? "All dates"}
                    </Button.Label>
                  </Button.Root>
                }
              />
              <Popover.Portal>
                <Popover.Positioner
                  side="bottom"
                  align="end"
                  sideOffset={8}
                  className="z-50"
                >
                  <Popover.Popup className="w-[min(90vw,320px)] rounded-3xl bg-surface shadow-level-3 outline-none transition-all duration-150 ease-emphasized data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0">
                    <HistoryCalendar
                      selectedDate={selectedDate}
                      markedDates={markedDates}
                      onSelectDate={(date) => {
                        setSelectedDate(date);
                        setCalendarPopoverOpen(false);
                      }}
                      className="lg:w-full"
                    />
                  </Popover.Popup>
                </Popover.Positioner>
              </Popover.Portal>
            </Popover.Root>
          </div>
        </Activity>
      </PageLayout.Header>

      <Activity mode={error ? "visible" : "hidden"}>
        <div
          role="alert"
          className="mb-4 rounded-2xl bg-error-container px-4 py-2.5 text-sm text-on-error-container"
        >
          {error}
        </div>
      </Activity>

      {isLoading ? (
        <LoadingState ariaLabel="Loading history" label="Loading history" />
      ) : (
        <div className="flex min-h-0 flex-1 flex-col gap-6 lg:flex-row lg:items-start">
          <section
            aria-label="Response timeline"
            className="-mx-2 flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-2 py-2 scrollbar-none"
          >
            {groups.length === 0 ? (
              <EmptyHistoryState
                selectedDateLabel={selectedDateLabel}
                onClearFilter={() => setSelectedDate(null)}
              />
            ) : (
              <Accordion.Root className="space-y-6">
                {groups.map((group) => (
                  <div key={group.dateIso} className="space-y-3">
                    <Typography
                      as="h2"
                      variant="label-lg"
                      tone="muted"
                      className="sticky top-0 z-10 bg-surface py-1"
                    >
                      {group.headingLabel}
                    </Typography>

                    <div className="space-y-3">
                      {group.entries.map((entry) => {
                        const alarmTimeLabel = formatDateInput(
                          entry.alarmTime,
                          DATE_PATTERNS.TIME_12H,
                        );
                        const completedTimeLabel = formatIsoTimestamp(
                          entry.completedAt,
                          DATE_PATTERNS.TIME_12H,
                        );
                        const checkedSet = new Set(
                          entry.checkedItems.map((item) => item.id),
                        );
                        const itemsToShow =
                          entry.checklistItems.length > 0
                            ? entry.checklistItems
                            : entry.checkedItems;
                        const noteText = entry.note?.trim() ?? "";

                        return (
                          <Card.Root key={entry.id} variant="outlined">
                            <Accordion.Item value={entry.id}>
                              <Accordion.Header>
                                <Accordion.Trigger className="group flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-4 text-left transition-colors duration-150 hover:bg-surface-low focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary">
                                  <div className="flex items-baseline gap-2.5">
                                    <Typography
                                      as="span"
                                      variant="title-lg"
                                      className="tabular-nums tracking-tight"
                                    >
                                      {alarmTimeLabel}
                                    </Typography>
                                    <Typography
                                      as="span"
                                      variant="body-sm"
                                      tone="muted"
                                    >
                                      Completed {completedTimeLabel}
                                    </Typography>
                                  </div>
                                  <Icon
                                    name="chevron-down"
                                    size="sm"
                                    className="shrink-0 text-on-surface-variant transition-transform duration-200 ease-emphasized group-data-[panel-open]:rotate-180"
                                  />
                                </Accordion.Trigger>
                              </Accordion.Header>

                              <Accordion.Panel className="h-[var(--accordion-panel-height)] overflow-hidden transition-[height] duration-200 ease-emphasized data-[starting-style]:h-0 data-[ending-style]:h-0">
                                <div className="border-t border-outline-variant px-6 py-4">
                                  {itemsToShow.length > 0 ? (
                                    <ul
                                      aria-label={`Recorded response for ${alarmTimeLabel}`}
                                      className="space-y-2"
                                    >
                                      {itemsToShow.map((item) => {
                                        const isChecked = checkedSet.has(
                                          item.id,
                                        );
                                        return (
                                          <li
                                            key={item.id}
                                            className="flex items-center gap-2.5"
                                          >
                                            <span
                                              aria-hidden="true"
                                              className={cn(
                                                "flex size-4 shrink-0 items-center justify-center rounded-[4px] border",
                                                isChecked
                                                  ? "border-primary bg-primary text-on-primary"
                                                  : "border-outline bg-transparent",
                                              )}
                                            >
                                              <Activity
                                                mode={
                                                  isChecked
                                                    ? "visible"
                                                    : "hidden"
                                                }
                                              >
                                                <Icon name="check" size="xs" />
                                              </Activity>
                                            </span>
                                            <Typography
                                              as="span"
                                              variant="body-md"
                                              tone={
                                                isChecked ? "default" : "muted"
                                              }
                                            >
                                              {item.label}
                                            </Typography>
                                          </li>
                                        );
                                      })}
                                    </ul>
                                  ) : (
                                    <Typography variant="body-sm" tone="muted">
                                      No checklist items
                                    </Typography>
                                  )}

                                  <Activity
                                    mode={noteText ? "visible" : "hidden"}
                                  >
                                    <div className="mt-4 space-y-1 border-t border-outline-variant/60 pt-3">
                                      <Typography
                                        as="h3"
                                        variant="label-md"
                                        tone="muted"
                                      >
                                        Note
                                      </Typography>
                                      <Typography
                                        variant="body-md"
                                        className="whitespace-pre-wrap wrap-break-word"
                                      >
                                        {noteText}
                                      </Typography>
                                    </div>
                                  </Activity>
                                </div>
                              </Accordion.Panel>
                            </Accordion.Item>
                          </Card.Root>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </Accordion.Root>
            )}
          </section>

          <div className="hidden lg:block lg:shrink-0">
            <HistoryCalendar
              selectedDate={selectedDate}
              markedDates={markedDates}
              onSelectDate={setSelectedDate}
            />
          </div>
        </div>
      )}
    </PageLayout.Root>
  );
}
