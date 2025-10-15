import 'dotenv/config';

/**
 * Generates adaptive daily fitness questions using a Hugging Face model.
 * @param previousAnswers - An array of previous answers.
 * @param userProfile - The user's profile information.
 * @returns A promise that resolves to an array of questions.
 */
export async function generateAdaptiveQuestions(previousAnswers: any[], userProfile: any): Promise<any[]> {
  const hfToken = process.env.HF_TOKEN;
  if (!hfToken) {
    console.warn("Hugging Face token not found. Using fallback questions.");
    return getFallbackQuestions();
  }

  const prompt = `
    Based on the following user profile and previous answers, generate 5-7 adaptive daily fitness and lifestyle questions in JSON format.
    The questions should be unique and not repeated from previous days.
    The output must be a valid JSON array of objects, where each object has "id", "question", and "type" fields.
    Valid types are: "number", "rating", "yes_no", "text".

    User Profile: ${JSON.stringify(userProfile)}
    Previous Answers: ${JSON.stringify(previousAnswers)}

    Generate new questions now.
  `;

  try {
    const response = await fetch('https://api-inference.huggingface.co/models/gpt2', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${hfToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ 
        inputs: prompt,
        parameters: { max_new_tokens: 250 }
      })
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`Hugging Face API error: ${response.statusText} - ${errorBody}`);
    }

    const result = await response.json();
    const generatedText = result[0].generated_text;
    
    const jsonMatch = generatedText.match(/(\[[\s\S]*\])/);
    if (jsonMatch && jsonMatch[0]) {
      return JSON.parse(jsonMatch[0]);
    }

    console.warn("Could not parse AI response, using fallback questions.");
    return getFallbackQuestions();

  } catch (error) {
    console.error("Error generating questions:", error);
    console.log("Using fallback questions due to error.");
    return getFallbackQuestions();
  }
}

function getFallbackQuestions() {
  return [
    { id: 1, question: "How many hours did you sleep last night?", type: "number" },
    { id: 2, question: "Rate your energy level today (1-5)", type: "rating" },
    { id: 3, question: "Did you exercise today?", type: "yes_no" },
    { id: 4, question: "Describe your meals today.", type: "text" },
    { id: 5, question: "How many glasses of water did you drink?", type: "number" }
  ];
}
