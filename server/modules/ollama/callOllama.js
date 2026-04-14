
export async function callOllama({model = "granite3.3", prompt}) {    
  axios.post(`${process.env.OLLAMA}/api/generate`, {
    model,
    prompt
  }).then(response => response.data)
    .catch(error => {
      console.error('Error calling Ollama:', error);
      throw new Error('Failed to get response from Ollama');
    });
}