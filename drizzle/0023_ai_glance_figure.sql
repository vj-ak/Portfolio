UPDATE settings
SET value = json_set(
  value,
  '$.metrics[1].value', '{ai}',
  '$.metrics[1].label', 'AI models, tools, and practices I use',
  '$.metrics[1].note', 'Agentic AI apps, retrieval (RAG), and models like Claude, Gemini, and Azure OpenAI.'
)
WHERE key = 'site'
  AND json_extract(value, '$.metrics[1].value') = '30%'
  AND json_extract(value, '$.metrics[1].label') = 'Faster releases via CI/CD automation';
