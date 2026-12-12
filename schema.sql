-- Sie Digitals price list. Run once on a new D1 database.
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  unit TEXT NOT NULL DEFAULT 'per design',
  sort INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  basic INTEGER,    -- empty (NULL) shows as Quote
  complex INTEGER,  -- empty (NULL) shows as Quote
  sort INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS items_category ON items (category_id, sort);
CREATE TABLE IF NOT EXISTS attempts (
  ip TEXT PRIMARY KEY,
  n INTEGER NOT NULL,
  t INTEGER NOT NULL
);

INSERT INTO categories (slug, name, description, unit, sort) VALUES ('presentations', 'Presentation', 'Slides for reports, seminars and school events.', 'per slide', 1);
INSERT INTO items (category_id, name, basic, complex, sort) VALUES ((SELECT id FROM categories WHERE slug = 'presentations'), 'Group reporting', 10, 20, 1);
INSERT INTO items (category_id, name, basic, complex, sort) VALUES ((SELECT id FROM categories WHERE slug = 'presentations'), 'Project presentation', 10, 15, 2);
INSERT INTO items (category_id, name, basic, complex, sort) VALUES ((SELECT id FROM categories WHERE slug = 'presentations'), 'Seminar slides', 15, 20, 3);
INSERT INTO items (category_id, name, basic, complex, sort) VALUES ((SELECT id FROM categories WHERE slug = 'presentations'), 'Workshop slides', 15, 20, 4);
INSERT INTO items (category_id, name, basic, complex, sort) VALUES ((SELECT id FROM categories WHERE slug = 'presentations'), 'School event slides', 10, 15, 5);
INSERT INTO categories (slug, name, description, unit, sort) VALUES ('graphics', 'Graphic designs', 'Posters, pubmats and announcements for your class or org.', 'per design', 2);
INSERT INTO items (category_id, name, basic, complex, sort) VALUES ((SELECT id FROM categories WHERE slug = 'graphics'), 'Poster', 80, 150, 1);
INSERT INTO items (category_id, name, basic, complex, sort) VALUES ((SELECT id FROM categories WHERE slug = 'graphics'), 'Pubmat', 80, 150, 2);
INSERT INTO items (category_id, name, basic, complex, sort) VALUES ((SELECT id FROM categories WHERE slug = 'graphics'), 'Tarpaulin layout', 150, 250, 3);
INSERT INTO items (category_id, name, basic, complex, sort) VALUES ((SELECT id FROM categories WHERE slug = 'graphics'), 'Event announcement', 80, 130, 4);
INSERT INTO items (category_id, name, basic, complex, sort) VALUES ((SELECT id FROM categories WHERE slug = 'graphics'), 'Invitation card', 50, 100, 5);
INSERT INTO categories (slug, name, description, unit, sort) VALUES ('educational', 'Educational materials', 'Information laid out clearly.', 'per design', 3);
INSERT INTO items (category_id, name, basic, complex, sort) VALUES ((SELECT id FROM categories WHERE slug = 'educational'), 'Infographic', 80, 150, 1);
INSERT INTO items (category_id, name, basic, complex, sort) VALUES ((SELECT id FROM categories WHERE slug = 'educational'), 'Brochure', 100, 200, 2);
INSERT INTO categories (slug, name, description, unit, sort) VALUES ('layouts', 'Layout designs', 'Finishing touches for notebooks, projects and events.', 'per design', 4);
INSERT INTO items (category_id, name, basic, complex, sort) VALUES ((SELECT id FROM categories WHERE slug = 'layouts'), 'Notebook cover', 30, 50, 1);
INSERT INTO items (category_id, name, basic, complex, sort) VALUES ((SELECT id FROM categories WHERE slug = 'layouts'), 'Cover page', 30, 50, 2);
INSERT INTO items (category_id, name, basic, complex, sort) VALUES ((SELECT id FROM categories WHERE slug = 'layouts'), 'Name tag', 20, 40, 3);
INSERT INTO categories (slug, name, description, unit, sort) VALUES ('templates', 'Digital templates', 'Planners, trackers and wallpapers to keep you organized.', 'per template', 5);
INSERT INTO items (category_id, name, basic, complex, sort) VALUES ((SELECT id FROM categories WHERE slug = 'templates'), 'Study planner', 50, 100, 1);
INSERT INTO items (category_id, name, basic, complex, sort) VALUES ((SELECT id FROM categories WHERE slug = 'templates'), 'To-do list', 30, 50, 2);
INSERT INTO items (category_id, name, basic, complex, sort) VALUES ((SELECT id FROM categories WHERE slug = 'templates'), 'Habit tracker', 30, 50, 3);
INSERT INTO items (category_id, name, basic, complex, sort) VALUES ((SELECT id FROM categories WHERE slug = 'templates'), 'Digital planner page', 50, 80, 4);
INSERT INTO items (category_id, name, basic, complex, sort) VALUES ((SELECT id FROM categories WHERE slug = 'templates'), 'Class schedule wallpaper', 40, 50, 5);
