'use server';

import { consultExpert } from '@/ai/flows/consult-expert';
import type { ConsultExpertInput } from '@/ai/flows/consult-expert';

const fallbackResponses = {
  agronomist: {
    advice: "Based on general agricultural practices, ensure proper soil preparation, timely irrigation, and balanced fertilization. Monitor crop health regularly and consult local extension services for specific recommendations.",
    recommendations: [
      "Test soil pH and nutrient levels",
      "Implement integrated pest management",
      "Use crop rotation for soil health",
      "Maintain proper irrigation scheduling"
    ],
    followUp: ["What specific crop are you dealing with?", "Can you describe the symptoms you're seeing?"]
  },
  soil_scientist: {
    advice: "For optimal soil health, focus on organic matter addition, proper drainage, and avoiding soil compaction. Regular soil testing is crucial for sustainable farming.",
    recommendations: [
      "Add organic compost regularly",
      "Avoid over-tillage",
      "Test soil pH annually",
      "Implement cover cropping"
    ],
    followUp: ["What is your soil type?", "Have you done recent soil testing?"]
  },
  pest_control: {
    advice: "Practice integrated pest management starting with cultural, mechanical, and biological controls before chemical options. Regular field monitoring is essential.",
    recommendations: [
      "Identify pests correctly before treatment",
      "Use beneficial insects when possible",
      "Apply pesticides only when necessary",
      "Rotate different pest control methods"
    ],
    followUp: ["What pest are you seeing?", "How severe is the infestation?"]
  },
  market_advisor: {
    advice: "Market prices fluctuate based on supply, demand, and seasonal factors. Consider storage options, value addition, and direct marketing to consumers for better returns.",
    recommendations: [
      "Monitor local mandi prices regularly",
      "Consider post-harvest processing",
      "Explore contract farming options",
      "Join farmer producer organizations"
    ],
    followUp: ["What crop are you planning to sell?", "What is your expected harvest quantity?"]
  }
};

export async function consultExpertAction(input: ConsultExpertInput) {
  try {
    const result = await consultExpert(input);
    return result;
  } catch (error) {
    console.error('Error in consultExpertAction:', error);
    // Fallback response
    const fallback = fallbackResponses[input.expertType] || fallbackResponses.agronomist;
    return {
      advice: fallback.advice,
      recommendations: fallback.recommendations,
      followUp: fallback.followUp,
      isFallback: true
    };
  }
}
