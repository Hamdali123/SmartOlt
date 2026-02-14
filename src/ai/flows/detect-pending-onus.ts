'use server';
/**
 * @fileOverview A flow for detecting ONUs that are pending provisioning by connecting to the OLT hardware.
 *
 * - detectPendingOnus - A function that returns a list of ONUs with 'Pending' status.
 * - OnuArraySchema - The output schema for the detected ONUs.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
import { firebaseConfig } from '@/firebase/config';
import type { Onu, Olt } from '@/lib/definitions';

// =========================================================================
// == HARDWARE CONNECTION DISABLED (Temporarily) ==
// =========================================================================
// The 'net-snmp' package was causing installation errors. To fix this,
// the hardware connection logic has been temporarily commented out.
// To re-enable it, you will need to:
// 1. Add "net-snmp": "^1.2.2" to "dependencies" in package.json
// 2. Add a valid version for "@types/net-snmp" to "devDependencies"
// 3. Uncomment the code below.
// =========================================================================
// import * as snmp from 'net-snmp';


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

/*
function snmpWalk(session: snmp.Session, oid: string): Promise<snmp.Varbind[]> {
  return new Promise((resolve, reject) => {
    const varbinds: snmp.Varbind[] = [];
    session.walk(oid, 20, 
      (chunk) => {
        varbinds.push(...chunk);
      },
      (error) => {
        session.close();
        if (error) {
          return reject(error);
        }
        resolve(varbinds);
      }
    );
  });
}
*/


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

    // =========================================================================
    // == HARDWARE CONNECTION DISABLED - SIMULATION ACTIVE ==
    // =========================================================================
    // This section now simulates finding a pending ONU.
    console.log("SIMULATION: Searching for pending ONUs in the database instead of connecting to hardware.");
    const onusRef = collection(firestore, 'onus');
    const pendingOnusSnapshot = await getDocs(onusRef);
    const pendingOnus = pendingOnusSnapshot.docs
        .map(doc => doc.data() as Onu)
        .filter(onu => onu.provisionedStatus === 'Pending');

    for (const onu of pendingOnus) {
        allDetectedOnus.push({
            id: onu.id,
            serialNumber: onu.serialNumber,
            macAddress: onu.macAddress,
            oltId: onu.oltId,
            status: 'Detected',
            provisionedStatus: 'Pending',
        });
    }

    console.log(`Simulation complete. Found ${allDetectedOnus.length} pending ONUs.`);
    
    // =========================================================================
    // == ORIGINAL HARDWARE CODE (COMMENTED OUT) ==
    // =========================================================================
    /*
    const oltsRef = collection(firestore, 'olts');
    const oltsSnapshot = await getDocs(oltsRef);
    const olts = oltsSnapshot.docs.map(doc => doc.data() as Olt);

    for (const olt of olts) {
        console.log(`Connecting to OLT: ${olt.name} at ${olt.ipAddress} (Brand: ${olt.brand})...`);

        let unprovisionedOnuOid = "1.3.6.1.4.1.2011.6.128.1.1.2.43.1.9"; // Default to Huawei OID
        
        if (olt.brand === 'ZTE') {
            unprovisionedOnuOid = "1.3.6.1.4.1.3902.1012.3.50.1.1.1.0";
        } else if (olt.brand === 'Fiberhome') {
            unprovisionedOnuOid = "1.3.6.1.4.1.5875.800.3.9.3.1.0";
        }
        
        const sessionOptions: snmp.SessionOptions = {
          port: 161,
          retries: 1,
          timeout: 5000, // 5 seconds
          version: snmp.Version2c
        };

        const session = snmp.createSession(olt.ipAddress, olt.snmpCommunity, sessionOptions);

        try {
            const varbinds = await snmpWalk(session, unprovisionedOnuOid);

            for (const varbind of varbinds) {
                 const serialNumber = varbind.value.toString('ascii').replace(/[^a-zA-Z0-9]/g, '');

                 if (serialNumber) {
                     console.log(`Detected ONU with SN: ${serialNumber} on OLT ${olt.name}`);
                     allDetectedOnus.push({
                        id: varbind.oid, 
                        serialNumber: serialNumber,
                        macAddress: '00:00:00:00:00:00',
                        oltId: olt.id,
                        status: 'Detected',
                        provisionedStatus: 'Pending',
                     });
                 }
            }
        } catch (error: any) {
            console.error(`SNMP Error for OLT ${olt.name}: ${error.message}`);
        }
    }
    console.log(`Detection complete. Found ${allDetectedOnus.length} unprovisioned ONUs in total.`);
    */

    return allDetectedOnus;
  }
);
