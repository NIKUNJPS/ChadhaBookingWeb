-- The Dharamshala's 12 rooms (3, 10 and 11 do not exist). Floor, type, capacity and beds are
-- starting values only — edit them on /admin/rooms. Room 15 starts as the bunk-bed room (8 beds).
INSERT INTO "rooms" ("number", "type", "capacity", "beds") VALUES
  (1, 'family', 4, 0),
  (2, 'family', 4, 0),
  (4, 'family', 4, 0),
  (5, 'family', 4, 0),
  (6, 'family', 4, 0),
  (7, 'family', 4, 0),
  (8, 'family', 4, 0),
  (9, 'family', 4, 0),
  (12, 'family', 4, 0),
  (13, 'family', 4, 0),
  (14, 'family', 4, 0),
  (15, 'bunk', 8, 8)
ON CONFLICT ("number") DO NOTHING;
--> statement-breakpoint
INSERT INTO "settings" ("key", "value") VALUES ('bunkPerBed', 'false'::jsonb) ON CONFLICT ("key") DO NOTHING;
