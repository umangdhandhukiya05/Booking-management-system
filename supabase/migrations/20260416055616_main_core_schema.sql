CREATE TYPE table_category AS ENUM ('window', 'booth', 'standard', 'outdoor');
CREATE TYPE booking_status AS ENUM ('pending', 'confirmed', 'cancelled', 'completed', 'no-show');

CREATE TABLE IF NOT EXISTS tables (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    table_number text UNIQUE NOT NULL,
    capacity int NOT NULL CHECK (capacity > 0),
    category table_category DEFAULT 'standard',
    is_active boolean DEFAULT true,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE TABLE bookings (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at timestamptz DEFAULT now(),
  user_id uuid REFERENCES auth.users NOT NULL, 
  table_id uuid REFERENCES tables NOT NULL,    
  booking_date date NOT NULL,                  
  start_time time NOT NULL,                   
  end_time time NOT NULL,                      
  guest_count int NOT NULL,
  status booking_status DEFAULT 'pending',
  
  CONSTRAINT logical_time CHECK (end_time > start_time)
);

ALTER TABLE tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "tables are view by everyone" ON tables
    FOR SELECT USING (true);

CREATE POLICY "user can view own bookings" ON bookings
    FOR SELECT USING (AUTH.uid() = user_id);

CREATE POLICY "user can insert own bookings" ON bookings
    FOR INSERT WITH CHECK (AUTH.uid() = user_id);


-- rpc function to prevent concurrency

CREATE OR REPLACE FUNCTION create_booking_v1(
    p_table_id uuid,
    p_date date,
    p_start time,
    p_end time,
    p_guests int
) RETURNS uuid AS $$
DECLARE 
    v_new_id uuid;
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM tables WHERE id = p_table_id AND capacity >= p_guests
    ) THEN
      RAISE EXCEPTION 'table capacity is not sufficient';
    END IF;

    IF EXISTS (
        SELECT 1 FROM bookings
        WHERE table_id = p_table_id
        AND booking_date = p_date
        AND status NOT IN ('cancelled','no-show')
        AND (start_time, end_time) OVERLAPS (p_start, p_end)
    ) THEN
        RAISE EXCEPTION 'table is already booked for this time slot';
    END IF;

    INSERT INTO bookings (user_id, table_id, booking_date, start_time, end_time, guest_count)
    VALUES (auth.uid(), p_table_id, p_date, p_start, p_end, p_guests)
    RETURNING id INTO v_new_id;

    RETURN v_new_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;