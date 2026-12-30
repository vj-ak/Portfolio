UPDATE credentials
SET credential_url = 'https://trainings.internshala.com/view_certificate/2D748638-D6DB-90CA-CDF0-A3093D7F581F/D28BC35B-8BDA-AB5F-DDE8-1F6EA13CFF68/',
    updated_at = unixepoch() * 1000
WHERE kind = 'certification' AND title = 'Deep Learning' AND issuer = 'Internshala' AND credential_url IS NULL;
--> statement-breakpoint
UPDATE credentials
SET credential_url = 'https://www.freecodecamp.org/certification/fcce3f1671b-b7ae-4fed-8b15-d6b54b70c388/foundational-c-sharp-with-microsoft',
    updated_at = unixepoch() * 1000
WHERE kind = 'certification' AND title = 'Foundational C#' AND issuer = 'freeCodeCamp · Microsoft' AND credential_url IS NULL;