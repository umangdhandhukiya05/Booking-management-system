-- First, clear existing tables to avoid "Unique" errors
TRUNCATE TABLE tables CASCADE;

INSERT INTO tables (table_number, capacity, category) VALUES 
-- Small Window Tables (Perfect for Coffee/Dates)
('W1', 2, 'window'), 
('W2', 2, 'window'), 
('W3', 2, 'window'),

-- Standard Tables (The middle of the room)
('S1', 4, 'standard'), 
('S2', 4, 'standard'), 
('S3', 4, 'standard'),
('S4', 4, 'standard'),

-- Large Booths (For Families/Groups)
('B1', 6, 'booth'), 
('B2', 8, 'booth'),

-- Outdoor Tables
('O1', 4, 'outdoor'),
('O2', 4, 'outdoor');