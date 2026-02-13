'use server';

import { predictNetworkOutage, type PredictNetworkOutageOutput, type PredictNetworkOutageInput } from '@/ai/flows/predict-network-outage';
import { z } from 'zod';

const PredictInputSchema = z.object({
  currentOnuStatus: z.string().min(10, { message: 'Please provide more detail on ONU status.' }),
  currentTrafficData: z.string().min(10, { message: 'Please provide more detail on traffic data.' }),
  currentBandwidthUsage: z.string().min(10, { message: 'Please provide more detail on bandwidth usage.' }),
  historicalOutageData: z.string().min(10, { message: 'Please provide more detail on historical outages.' }),
  historicalPerformanceData: z.string().min(10, { message: 'Please provide more detail on historical performance.' }),
});

export type PredictionState = {
  formErrors?: {
    currentOnuStatus?: string[];
    currentTrafficData?: string[];
    currentBandwidthUsage?: string[];
    historicalOutageData?: string[];
    historicalPerformanceData?: string[];
  };
  errorMessage?: string;
  data?: PredictNetworkOutageOutput;
};

export async function getOutagePrediction(prevState: PredictionState, formData: FormData): Promise<PredictionState> {
  const validatedFields = PredictInputSchema.safeParse({
    currentOnuStatus: formData.get('currentOnuStatus'),
    currentTrafficData: formData.get('currentTrafficData'),
    currentBandwidthUsage: formData.get('currentBandwidthUsage'),
    historicalOutageData: formData.get('historicalOutageData'),
    historicalPerformanceData: formData.get('historicalPerformanceData'),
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
    return {
      errorMessage: 'Prediction failed. Please try again later.',
    };
  }
}
