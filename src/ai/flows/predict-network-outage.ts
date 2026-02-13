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

const PredictNetworkOutageInputSchema = z.object({
  currentOnuStatus: z
    .string()
    .describe('Detailed current status of ONUs, including any anomalies or offline devices.'),
  currentTrafficData: z
    .string()
    .describe('Current network traffic patterns and volume, e.g., "High utilization on core links".'),
  currentBandwidthUsage: z
    .string()
    .describe('Current bandwidth consumption across the network, e.g., "Peak usage at 90% of capacity".'),
  historicalOutageData: z
    .string()
    .describe('Summary of past outage events, their causes, and resolutions, e.g., "Last month, a power surge caused 10 ONUs to go offline in Area A."),
  historicalPerformanceData: z
    .string()
    .describe('Summary of historical network performance metrics like average latency, uptime, and common issues.'),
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
  input: {schema: PredictNetworkOutageInputSchema},
  output: {schema: PredictNetworkOutageOutputSchema},
  prompt: `You are an expert network operations center (NOC) analyst. Your task is to predict potential network outages based on provided data.

Analyze the following information and provide a prediction, confidence score, potential impact, identified risk factors, and preventive measures.

### Current ONU Status:
{{{currentOnuStatus}}}

### Current Traffic Data:
{{{currentTrafficData}}}

### Current Bandwidth Usage:
{{{currentBandwidthUsage}}}

### Historical Outage Data:
{{{historicalOutageData}}}

### Historical Performance Data:
{{{historicalPerformanceData}}}

Based on this data, predict the likelihood of a network outage and provide actionable insights.
Your response MUST be a JSON object conforming to the PredictNetworkOutageOutputSchema.`,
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
