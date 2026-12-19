DELETE FROM schedule_response
WHERE id NOT IN (
  SELECT id FROM (
    SELECT id,
           ROW_NUMBER() OVER (
             PARTITION BY template_id, scheduled_for
             ORDER BY completed_at ASC, rowid ASC
           ) AS rn
    FROM schedule_response
  )
  WHERE rn = 1
);

CREATE UNIQUE INDEX idx_schedule_response_template_slot
  ON schedule_response(template_id, scheduled_for);
