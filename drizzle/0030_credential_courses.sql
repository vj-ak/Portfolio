UPDATE credentials
SET kind = 'course',
    updated_at = unixepoch() * 1000
WHERE kind = 'certification' AND badge IS NULL AND (
  (issuer = 'Udemy' AND title IN (
    'Full-Stack .NET Architecture with C#',
    'SPA Development — Angular, ASP.NET, SQL Server',
    'Azure OpenAI with Prompt Engineering'
  ))
  OR (issuer = 'Internshala' AND title = 'Deep Learning')
);