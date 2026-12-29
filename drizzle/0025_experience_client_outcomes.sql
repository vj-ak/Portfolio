ALTER TABLE `experience` ADD `client_period` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `experience` ADD `client_outcomes` text DEFAULT '[]' NOT NULL;
--> statement-breakpoint
UPDATE experience
SET outcomes = '["Contributed to technical design and code reviews across cross-functional teams."]',
    client_period = 'Joined Dec 2025',
    client_outcomes = '["Contributed to customer communication and market-enablement work, including a messaging platform migration and consent flows.","Developed and supported integrations with .NET microservices, Azure Functions, and event-driven messaging, from testing through deployment.","Monitored business-critical services, investigated complex integration issues, and supported data recovery improvements.","Supported peak-season retail operations through Black Friday and Cyber Monday 2026.","Worked across teams to resolve dependencies and deliver market requirements."]',
    updated_at = unixepoch() * 1000
WHERE company = 'Publicis Sapient' AND client = 'H&M'
  AND json(outcomes) = json('["Contributed to customer communication and market-enablement work for a global retail client, including a messaging platform migration and consent flows.","Developed and supported integrations with .NET microservices, Azure Functions, and event-driven messaging, from testing through deployment.","Monitored business-critical services, investigated complex integration issues, and supported data recovery improvements.","Supported peak-season retail operations through Black Friday and Cyber Monday 2026.","Contributed to technical design and code reviews, and worked across teams to resolve dependencies."]');
