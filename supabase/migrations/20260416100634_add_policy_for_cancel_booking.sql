DROP POLICY "user can view own bookings" ON bookings;
DROP POLICY "user can insert own bookings" ON bookings;


CREATE POLICY "Users can view own bookings" 
ON bookings FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own bookings" 
ON bookings FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can cancel own bookings 24h before" 
ON bookings FOR UPDATE
USING (
  auth.uid() = user_id 
  AND 
  (booking_date + start_time) > (now() + interval '24 hours')
);