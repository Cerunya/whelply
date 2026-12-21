ALTER TABLE "breeder_profiles"
ADD COLUMN IF NOT EXISTS "theme_layout" TEXT NOT NULL DEFAULT '2d';
