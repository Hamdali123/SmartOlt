'use server';
/**
 * @fileOverview A flow for detecting ONUs that are pending provisioning by connecting to the OLT hardware.
 *
 * - detectPendingOnus - A function that returns a list of ONUs with 'Pending' status.
 * - OnuArraySchema - The output schema for the detected ONUS.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
import { firebaseConfig } from '@/firebase/config';
import type { Onu, Olt } from '@/lib/definitions';
// Use require for net-snmp to avoid issues with TypeScript types
const snmp = require('net-snmp');


// Server-side Firestore initialization
function getDb() {
    if (!getApps().length) {
        initializeApp(firebaseConfig);
    }
    return getFirestore(getApp());
}

// Using a simplified schema for the output, can be expanded from the main definition
const OnuSchema = z.object({
  id: z.string(), // The ID is now the OID from SNMP, as it's not yet in Firestore
  serialNumber: z.string(),
  macAddress: z.string(),
  oltId: z.string(),
  status: z.string(),
  provisionedStatus: z.string(),
});
const OnuArraySchema = z.array(OnuSchema);

export type DetectedOnu = z.infer<typeof OnuSchema>;


// Since we are using require, we'll use `any` for the types from net-snmp
function snmpWalk(session: any, oid: string): Promise<any[]> {
  return new Promise((resolve, reject) => {
    const varbinds: any[] = [];
    session.walk(oid, 20, 
      (chunk: any) => {
        varbinds.push(...chunk);
      },
      (error: any) => {
        session.close();
        if (error) {
          return reject(error);
        }
        resolve(varbinds);
      }
    );
  });
}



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
    const allDetectedOnus: DetectedOnu[] = [];

    
    const oltsRef = collection(firestore, 'olts');
    const oltsSnapshot = await getDocs(oltsRef);
    const olts = oltsSnapshot.docs.map(doc => doc.data() as Olt);

    for (const olt of olts) {
        console.log(`Connecting to OLT: ${olt.name} at ${olt.ipAddress} (Brand: ${olt.brand})...`);

        // OIDs for unprovisioned ONU serial numbers
        // These can vary between firmware versions, so they may need adjustment.
        let unprovisionedOnuOid = "1.3.6.1.4.1.2011.6.128.1.1.2.43.1.9"; // Default to Huawei OID
        
        if (olt.brand === 'ZTE') {
            // This OID is for ZTE autodiscovery. For a ZXA10 C600, this is a common starting point.
            unprovisionedOnuOid = "1.3.6.1.4.1.3902.1012.3.50.1.1.1.0";
        } else if (olt.brand === 'Fiberhome') {
            unprovisionedOnuOid = "1.3.6.1.4.1.5875.800.3.9.3.1.0";
        }
        
        const sessionOptions: any = {
          port: 161,
          retries: 1,
          timeout: 5000, // 5 seconds
          version: snmp.Version2c
        };

        const session = snmp.createSession(olt.ipAddress, olt.snmpCommunity, sessionOptions);

        try {
            const varbinds = await snmpWalk(session, unprovisionedOnuOid);

            for (const varbind of varbinds) {
                 // The value returned by SNMP can be a Buffer. We convert it to a string.
                 // The replace() function is used to clean up any non-alphanumeric characters.
                 const serialNumber = varbind.value.toString('ascii').replace(/[^a-zA-Z0-9]/g, '');

                 if (serialNumber) {
                     console.log(`Detected ONU with SN: ${serialNumber} on OLT ${olt.name}`);
                     allDetectedOnus.push({
                        id: varbind.oid, // Using the full OID as a temporary unique ID
                        serialNumber: serialNumber,
                        macAddress: '00:00:00:00:00:00', // MAC address might require a different OID
                        oltId: olt.id,
                        status: 'Detected',
                        provisionedStatus: 'Pending',
                     });
                 }
            }
        } catch (error: any) {
            console.error(`SNMP Error for OLT ${olt.name}: ${error.message}. Ensure the IP and SNMP Community are correct and the device is reachable.`);
        }
    }
    console.log(`Detection complete. Found ${allDetectedOnus.length} unprovisioned ONUs in total.`);
    

    return allDetectedOnus;
  }
);
