ALTER TABLE bookings 
ADD CONSTRAINT unique_table_booking 
UNIQUE (table_id, booking_date, start_time);