'use server';

import { predictNetworkOutage, type PredictNetworkOutageOutput, type PredictNetworkOutageInput } from '@/ai/flows/predict-network-outage';
import { z } from 'zod';

const PredictInputSchema = z.object({
  additionalObservations: z.string().optional(),
});

export type PredictionState = {
  formErrors?: {
    additionalObservations?: string[];
  };
  errorMessage?: string;
  data?: PredictNetworkOutageOutput;
};

export async function getOutagePrediction(prevState: PredictionState, formData: FormData): Promise<PredictionState> {
  const validatedFields = PredictInputSchema.safeParse({
    additionalObservations: formData.get('additionalObservations'),
  });

  if (!validatedFields.success) {
    return {
      formErrors: validatedFields.error.flatten().fieldErrors,
    };
  }
  
  const inputData: PredictNetworkOutageInput = validatedFields.data;

  try {
    const result = await predictNetworkOutage(inputData);
    return { data: result };
  } catch (e) {
    console.error("Prediction flow failed:", e);
    return {
      errorMessage: 'Prediction failed. There might be an issue with the backend service. Please try again later.',
    };
  }
}
