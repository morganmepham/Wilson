
import { Ollama } from 'ollama';

const ollama = new Ollama({ 
  host: process.env.OLLAMA || 'http://localhost:11434',
  headers: {
    "Authorization": `Bearer ${process.env.OLLAMA_API_KEY}`
  }
});

const tools = {
  web_search: async (args) => {
    const query = typeof args === 'string' ? args : args.query;
    console.log("Executing web_search tool with query:", query);
    if (!query) {
      throw new Error('Query is required for web search');
    }
    return await ollama.webSearch({ query });
  },
};

export async function callOllama({ model = "qwen3.5", prompt, useWebSearch = false }) {
  console.log("callOllama called with prompt:", prompt);
  console.log("useWebSearch:", useWebSearch);
  
  const messages = [
    {
      role: 'system',
      content: useWebSearch ? 'You may use web_search for current or factual questions.' : 'You are a helpful assistant.',
    },
    { role: 'user', content: prompt },
  ];

  try {
    while (true) {
      const resp = await ollama.chat({
        model,
        messages,
        ...(useWebSearch && {
          tools: [
            {
              type: 'function',
              function: {
                name: 'web_search',
                description: 'Search the internet for recent or factual information.',
                parameters: {
                  type: 'object',
                  properties: {
                    query: { type: 'string' },
                  },
                  required: ['query'],
                },
              },
            },
          ],
        }),
        stream: false,
      });

      messages.push(resp.message);

      if (!resp.message.tool_calls?.length) {
        return resp.message.content;
      }

      // Process tool calls and add results back to messages
      for (const call of resp.message.tool_calls) {
        if (call.function.name === 'web_search') {
          const args = typeof call.function.arguments === 'string' 
            ? JSON.parse(call.function.arguments)
            : call.function.arguments;
            console.log("args ", args);
            
          const result = await tools.web_search(args);
          console.log("Web search result:", result);
          messages.push({
            role: 'tool',
            tool_name: 'web_search',
            content: JSON.stringify(result),
          });
        }
      }
    }
  } catch (error) {
    console.error('Error calling Ollama:', error);
    throw new Error('Failed to get response from Ollama');
  }
}