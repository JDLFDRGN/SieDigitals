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
  basic INTEGER,
  complex INTEGER,
  unit TEXT NOT NULL DEFAULT 'per design',
  sort INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS items_category ON items (category_id, sort);
CREATE TABLE IF NOT EXISTS attempts (
  ip TEXT PRIMARY KEY,
  n INTEGER NOT NULL,
  t INTEGER NOT NULL
);

INSERT INTO categories (slug, name, description, unit, sort) VALUES ('presentations', 'Presentation', 'Slides for reports, seminars and school events.', 'per slide', 1);
INSERT INTO items (category_id, name, basic, complex, unit, sort) VALUES ((SELECT id FROM categories WHERE slug = 'presentations'), 'Group reporting', 10, 20, (SELECT unit FROM categories WHERE slug = 'presentations'), 1);
INSERT INTO items (category_id, name, basic, complex, unit, sort) VALUES ((SELECT id FROM categories WHERE slug = 'presentations'), 'Project presentation', 10, 15, (SELECT unit FROM categories WHERE slug = 'presentations'), 2);
INSERT INTO items (category_id, name, basic, complex, unit, sort) VALUES ((SELECT id FROM categories WHERE slug = 'presentations'), 'Seminar slides', 15, 20, (SELECT unit FROM categories WHERE slug = 'presentations'), 3);
INSERT INTO items (category_id, name, basic, complex, unit, sort) VALUES ((SELECT id FROM categories WHERE slug = 'presentations'), 'Workshop slides', 15, 20, (SELECT unit FROM categories WHERE slug = 'presentations'), 4);
INSERT INTO items (category_id, name, basic, complex, unit, sort) VALUES ((SELECT id FROM categories WHERE slug = 'presentations'), 'School event slides', 10, 15, (SELECT unit FROM categories WHERE slug = 'presentations'), 5);
INSERT INTO categories (slug, name, description, unit, sort) VALUES ('graphics', 'Graphic designs', 'Posters, pubmats and announcements for your class or org.', 'per design', 2);
INSERT INTO items (category_id, name, basic, complex, unit, sort) VALUES ((SELECT id FROM categories WHERE slug = 'graphics'), 'Poster', 80, 150, (SELECT unit FROM categories WHERE slug = 'graphics'), 1);
INSERT INTO items (category_id, name, basic, complex, unit, sort) VALUES ((SELECT id FROM categories WHERE slug = 'graphics'), 'Pubmat', 80, 150, (SELECT unit FROM categories WHERE slug = 'graphics'), 2);
INSERT INTO items (category_id, name, basic, complex, unit, sort) VALUES ((SELECT id FROM categories WHERE slug = 'graphics'), 'Tarpaulin layout', 150, 250, (SELECT unit FROM categories WHERE slug = 'graphics'), 3);
INSERT INTO items (category_id, name, basic, complex, unit, sort) VALUES ((SELECT id FROM categories WHERE slug = 'graphics'), 'Event announcement', 80, 130, (SELECT unit FROM categories WHERE slug = 'graphics'), 4);
INSERT INTO items (category_id, name, basic, complex, unit, sort) VALUES ((SELECT id FROM categories WHERE slug = 'graphics'), 'Invitation card', 50, 100, (SELECT unit FROM categories WHERE slug = 'graphics'), 5);
INSERT INTO categories (slug, name, description, unit, sort) VALUES ('educational', 'Educational materials', 'Information laid out clearly.', 'per design', 3);
INSERT INTO items (category_id, name, basic, complex, unit, sort) VALUES ((SELECT id FROM categories WHERE slug = 'educational'), 'Infographic', 80, 150, (SELECT unit FROM categories WHERE slug = 'educational'), 1);
INSERT INTO items (category_id, name, basic, complex, unit, sort) VALUES ((SELECT id FROM categories WHERE slug = 'educational'), 'Brochure', 100, 200, (SELECT unit FROM categories WHERE slug = 'educational'), 2);
INSERT INTO categories (slug, name, description, unit, sort) VALUES ('layouts', 'Layout designs', 'Finishing touches for notebooks, projects and events.', 'per design', 4);
INSERT INTO items (category_id, name, basic, complex, unit, sort) VALUES ((SELECT id FROM categories WHERE slug = 'layouts'), 'Notebook cover', 30, 50, (SELECT unit FROM categories WHERE slug = 'layouts'), 1);
INSERT INTO items (category_id, name, basic, complex, unit, sort) VALUES ((SELECT id FROM categories WHERE slug = 'layouts'), 'Cover page', 30, 50, (SELECT unit FROM categories WHERE slug = 'layouts'), 2);
INSERT INTO items (category_id, name, basic, complex, unit, sort) VALUES ((SELECT id FROM categories WHERE slug = 'layouts'), 'Name tag', 20, 40, (SELECT unit FROM categories WHERE slug = 'layouts'), 3);
INSERT INTO categories (slug, name, description, unit, sort) VALUES ('templates', 'Digital templates', 'Planners, trackers and wallpapers to keep you organized.', 'per template', 5);
INSERT INTO items (category_id, name, basic, complex, unit, sort) VALUES ((SELECT id FROM categories WHERE slug = 'templates'), 'Study planner', 50, 100, (SELECT unit FROM categories WHERE slug = 'templates'), 1);
INSERT INTO items (category_id, name, basic, complex, unit, sort) VALUES ((SELECT id FROM categories WHERE slug = 'templates'), 'To-do list', 30, 50, (SELECT unit FROM categories WHERE slug = 'templates'), 2);
INSERT INTO items (category_id, name, basic, complex, unit, sort) VALUES ((SELECT id FROM categories WHERE slug = 'templates'), 'Habit tracker', 30, 50, (SELECT unit FROM categories WHERE slug = 'templates'), 3);
INSERT INTO items (category_id, name, basic, complex, unit, sort) VALUES ((SELECT id FROM categories WHERE slug = 'templates'), 'Digital planner page', 50, 80, (SELECT unit FROM categories WHERE slug = 'templates'), 4);
INSERT INTO items (category_id, name, basic, complex, unit, sort) VALUES ((SELECT id FROM categories WHERE slug = 'templates'), 'Class schedule wallpaper', 40, 50, (SELECT unit FROM categories WHERE slug = 'templates'), 5);
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created INTEGER NOT NULL,
  ip TEXT NOT NULL,
  name TEXT NOT NULL,
  contact TEXT NOT NULL,
  deadline TEXT NOT NULL DEFAULT '',
  details TEXT NOT NULL DEFAULT '',
  items TEXT NOT NULL,
  estimate TEXT NOT NULL DEFAULT '',
  emailed INTEGER NOT NULL DEFAULT 0
);

-- Portfolio, uploaded images and editable page text.
-- Run ONCE on your existing D1 database (Cloudflare dashboard > D1 > your DB > Console, or wrangler d1 execute).
CREATE TABLE IF NOT EXISTS images (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  mime TEXT NOT NULL,
  data TEXT NOT NULL,          -- base64
  created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS works (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT '',
  text TEXT NOT NULL DEFAULT '',
  image TEXT NOT NULL,         -- "/api/img/12" (uploaded) or "img/g63.jpg" (file in the site)
  featured INTEGER NOT NULL DEFAULT 0,
  sort INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

INSERT INTO works (title, category, text, image, featured, sort) VALUES ('Class schedule wallpapers', 'Wallpaper', 'A set of phone wallpapers that keep the week''s classes on the lock screen.', 'img/g63.jpg', 1, 1);
INSERT INTO works (title, category, text, image, featured, sort) VALUES ('Pink and red schedule', 'Wallpaper', 'Class schedule wallpaper in two warm colorways.', 'img/g67.jpg', 1, 2);
INSERT INTO works (title, category, text, image, featured, sort) VALUES ('Green and lilac schedule', 'Wallpaper', 'Class schedule wallpaper in two cool colorways.', 'img/g74.jpg', 1, 3);
INSERT INTO works (title, category, text, image, featured, sort) VALUES ('Rose and cream schedule', 'Wallpaper', 'Class schedule wallpaper in two soft colorways.', 'img/g76.jpg', 1, 4);
INSERT INTO works (title, category, text, image, featured, sort) VALUES ('Posters and planners', 'Sample work', 'A sheet of sample poster and planner layouts.', 'img/g8.jpg', 1, 5);
INSERT INTO works (title, category, text, image, featured, sort) VALUES ('Group presentation slides', 'Sample work', '', 'img/g16.jpg', 0, 6);

INSERT OR IGNORE INTO settings (key, value) VALUES ('hero1_image', 'img/g63.jpg');
INSERT OR IGNORE INTO settings (key, value) VALUES ('hero1_caption', 'schedules');
INSERT OR IGNORE INTO settings (key, value) VALUES ('hero2_image', 'img/g8.jpg');
INSERT OR IGNORE INTO settings (key, value) VALUES ('hero2_caption', 'planners');
INSERT OR IGNORE INTO settings (key, value) VALUES ('portfolio_title', 'Our work');
INSERT OR IGNORE INTO settings (key, value) VALUES ('portfolio_intro', 'Wallpapers, posters, planners and slides designed at Sie Digitals.');
INSERT OR IGNORE INTO settings (key, value) VALUES ('featured_title', 'Featured work');
INSERT OR IGNORE INTO settings (key, value) VALUES ('featured_intro', 'Pick a title to preview it.');
