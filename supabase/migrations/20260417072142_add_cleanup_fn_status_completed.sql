CREATE OR REPLACE FUNCTION handle_completed_bookings()
RETURNS void AS $$
BEGIN
  UPDATE bookings
  SET status = 'completed'
  WHERE status IN ('confirmed', 'checked-in')
    AND (booking_date + start_time + interval '2 hours') < now(); 
END;
$$ LANGUAGE plpgsql;