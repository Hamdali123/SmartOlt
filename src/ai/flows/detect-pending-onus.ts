'use server';
/**
 * @fileOverview A flow for detecting ONUs that are pending provisioning.
 *
 * - detectPendingOnus - A function that returns a list of ONUs with 'Pending' status.
 * - OnuArraySchema - The output schema for the detected ONUs.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, collection, getDocs, query, where } from 'firebase/firestore';
import { firebaseConfig } from '@/firebase/config';
import type { Onu } from '@/lib/definitions';

// Server-side Firestore initialization
function getDb() {
    if (!getApps().length) {
        initializeApp(firebaseConfig);
    }
    return getFirestore(getApp());
}

// Using a simplified schema for the output, can be expanded from the main definition
const OnuSchema = z.object({
  id: z.string(),
  serialNumber: z.string(),
  macAddress: z.string(),
  oltId: z.string(),
  status: z.string(),
  provisionedStatus: z.string(),
});
const OnuArraySchema = z.array(OnuSchema);

export type DetectedOnu = z.infer<typeof OnuSchema>;

export async function detectPendingOnus(): Promise<DetectedOnu[]> {
  return detectPendingOnusFlow();
}

const detectPendingOnusFlow = ai.defineFlow(
  {
    name: 'detectPendingOnusFlow',
    outputSchema: OnuArraySchema,
  },
  async () => {
    const firestore = getDb();
    const onusRef = collection(firestore, 'onus');
    
    const q = query(onusRef, where('provisionedStatus', '==', 'Pending'));
    const querySnapshot = await getDocs(q);
    
    const pendingOnus: DetectedOnu[] = [];
    querySnapshot.forEach((doc) => {
        const data = doc.data() as Onu;
        pendingOnus.push({
            id: doc.id,
            serialNumber: data.serialNumber,
            macAddress: data.macAddress,
            oltId: data.oltId,
            status: data.status,
            provisionedStatus: data.provisionedStatus,
        });
    });

    return pendingOnus;
  }
);
