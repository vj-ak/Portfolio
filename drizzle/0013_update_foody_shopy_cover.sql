UPDATE projects
SET image = '/images/projects/foody-shopy-showcase.webp',
    image_alt = 'Illustration of Foody Shopy customer ordering, rider route tracking, and the admin order queue',
    updated_at = unixepoch() * 1000
WHERE slug = 'foody-shopy' AND image = '/images/projects/foody-shopy-cover.webp';
