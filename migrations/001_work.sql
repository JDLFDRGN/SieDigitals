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
