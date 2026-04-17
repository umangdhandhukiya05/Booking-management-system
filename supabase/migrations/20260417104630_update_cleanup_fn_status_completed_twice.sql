CREATE OR REPLACE FUNCTION handle_completed_bookings()
RETURNS void 
LANGUAGE plpgsql
SECURITY DEFINER 
AS $$
BEGIN
  UPDATE bookings
  SET status = 'completed'
  WHERE status IN ('confirmed', 'checked-in')
    -- Combine date/time and tell Postgres this is India Time (IST)
    -- Then compare it to "now" in the same timezone
    AND (booking_date + start_time) AT TIME ZONE 'Asia/Kolkata' < (now() - interval '2 hours');
END;
$$;