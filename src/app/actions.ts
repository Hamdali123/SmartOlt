'use server';

import { predictNetworkOutage, type PredictNetworkOutageOutput, type PredictNetworkOutageInput } from '@/ai/flows/predict-network-outage';
import { detectPendingOnus, type DetectedOnu } from '@/ai/flows/detect-pending-onus';
import { testOltConnection, type TestConnectionOutput } from '@/ai/flows/test-olt-connection';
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

export type AutoDetectState = {
    errorMessage?: string;
    data?: DetectedOnu[];
}

export type TestConnectionState = {
    errorMessage?: string;
    data?: TestConnectionOutput;
}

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

export async function detectPendingOnusAction(): Promise<AutoDetectState> {
    try {
        const result = await detectPendingOnus();
        return { data: result };
    } catch(e) {
        console.error("Auto-detect flow failed:", e);
        return {
            errorMessage: 'Auto-detection failed. Could not connect to the backend service.',
        }
    }
}

export async function testOltConnectionAction(oltId: string): Promise<TestConnectionState> {
    if (!oltId) {
        return { errorMessage: 'OLT ID is required.' };
    }
    try {
        const result = await testOltConnection(oltId);
        return { data: result };
    } catch (e) {
        console.error("Test connection flow failed:", e);
        return {
            errorMessage: 'Test connection failed. An unexpected error occurred on the server.',
        }
    }
}
