-- Add the current user as an admin
INSERT INTO public.admin_profiles (user_id, full_name, role)
VALUES ('60a104e4-64ba-4edc-9c72-af411411395a', 'Fadi Admin', 'admin')
ON CONFLICT (user_id) DO NOTHING;