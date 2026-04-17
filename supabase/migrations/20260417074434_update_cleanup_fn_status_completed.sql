ALTER TYPE booking_status ADD VALUE 'checked-in';

CREATE OR REPLACE FUNCTION handle_completed_bookings()
RETURNS void 
LANGUAGE plpgsql
SECURITY DEFINER 
AS $$
BEGIN
  UPDATE bookings
  SET status = 'completed'
  WHERE status IN ('confirmed', 'checked-in')

    AND (booking_date + start_time) < (now() - interval '3 hours');
END;
$$;