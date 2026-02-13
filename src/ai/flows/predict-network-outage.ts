'use server';
/**
 * @fileOverview This file implements a Genkit flow for predicting potential network outages.
 *
 * - predictNetworkOutage - A function that predicts network outages based on various inputs.
 * - PredictNetworkOutageInput - The input type for the predictNetworkOutage function.
 * - PredictNetworkOutageOutput - The return type for the predictNetworkOutage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, collection, getDocs, query, where } from 'firebase/firestore';
import { firebaseConfig } from '@/firebase/config';

// Server-side Firestore initialization
function getDb() {
    if (!getApps().length) {
        initializeApp(firebaseConfig);
    }
    return getFirestore(getApp());
}

const getNetworkHealthSummary = ai.defineTool(
  {
    name: 'getNetworkHealthSummary',
    description: 'Retrieves a summary of the current network health from the database, including ONU statuses and active alarms. Use this as the primary source of information for the prediction.',
    outputSchema: z.object({
        totalOnus: z.number(),
        offlineOnus: z.number(),
        activeAlarms: z.array(z.string()),
    }),
  },
  async () => {
    const firestore = getDb();
    const onusRef = collection(firestore, 'onus');
    const alarmsRef = collection(firestore, 'networkAlarms');

    const [onusSnapshot, alarmsSnapshot] = await Promise.all([
        getDocs(onusRef),
        getDocs(query(alarmsRef, where('status', '==', 'Active'))),
    ]);

    const totalOnus = onusSnapshot.size;
    const offlineOnus = onusSnapshot.docs.filter(doc => doc.data().status === 'Offline').length;

    const activeAlarms = alarmsSnapshot.docs.map(doc => doc.data().message as string);

    return {
        totalOnus,
        offlineOnus,
        activeAlarms,
    };
  }
);


const PredictNetworkOutageInputSchema = z.object({
  additionalObservations: z
    .string()
    .optional()
    .describe('Any additional observations from the user that might be relevant, e.g., "There was a thunderstorm in Area B this morning."'),
});
export type PredictNetworkOutageInput = z.infer<typeof PredictNetworkOutageInputSchema>;

const PredictNetworkOutageOutputSchema = z.object({
  outagePrediction: z
    .enum(['High', 'Medium', 'Low', 'None'])
    .describe('The predicted likelihood of a network outage.'),
  confidenceScore: z
    .number()
    .min(0)
    .max(1)
    .describe('A score (0-1) representing the confidence in the prediction.'),
  potentialImpact: z
    .string()
    .describe('A description of the potential impact if an outage occurs, e.g., "Service disruption for 50 customers in Area B".'),
  identifiedRiskFactors: z
    .array(z.string())
    .describe('A list of specific factors contributing to the prediction, e.g., ["Aging equipment", "High bandwidth spikes"]').optional(),
  preventiveMeasures: z
    .array(z.string())
    .describe('A list of suggested actions to mitigate the risk, e.g., ["Inspect aging cables", "Adjust traffic shaping rules"]').optional(),
});
export type PredictNetworkOutageOutput = z.infer<typeof PredictNetworkOutageOutputSchema>;

export async function predictNetworkOutage(
  input: PredictNetworkOutageInput
): Promise<PredictNetworkOutageOutput> {
  return predictNetworkOutageFlow(input);
}

const predictNetworkOutagePrompt = ai.definePrompt({
  name: 'predictNetworkOutagePrompt',
  tools: [getNetworkHealthSummary],
  input: {schema: PredictNetworkOutageInputSchema},
  output: {schema: PredictNetworkOutageOutputSchema},
  prompt: `You are an expert network operations center (NOC) analyst. Your task is to predict potential network outages.

First, call the getNetworkHealthSummary tool to retrieve the current network status from the database.

Then, analyze the retrieved data along with any additional user observations below to provide a prediction, confidence score, potential impact, identified risk factors, and preventive measures.

### Additional User Observations:
{{{additionalObservations}}}

Synthesize all information to make your final prediction. Your response MUST be a JSON object conforming to the PredictNetworkOutageOutputSchema.`,
});

const predictNetworkOutageFlow = ai.defineFlow(
  {
    name: 'predictNetworkOutageFlow',
    inputSchema: PredictNetworkOutageInputSchema,
    outputSchema: PredictNetworkOutageOutputSchema,
  },
  async input => {
    const {output} = await predictNetworkOutagePrompt(input);
    return output!;
  }
);
