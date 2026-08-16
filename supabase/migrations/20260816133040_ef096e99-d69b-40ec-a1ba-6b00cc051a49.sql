ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS first_name text,
  ADD COLUMN IF NOT EXISTS last_name text;

UPDATE public.profiles
SET first_name = NULLIF(split_part(trim(display_name), ' ', 1), ''),
    last_name = NULLIF(trim(substr(trim(display_name), length(split_part(trim(display_name), ' ', 1)) + 1)), '')
WHERE display_name IS NOT NULL AND first_name IS NULL;