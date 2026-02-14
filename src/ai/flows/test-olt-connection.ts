'use server';
/**
 * @fileOverview A flow for testing the SNMP connection to an OLT device.
 *
 * - testOltConnection - A function that attempts to connect to an OLT and returns the result.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import { firebaseConfig } from '@/firebase/config';
import type { Olt } from '@/lib/definitions';
const snmp = require('net-snmp');

// Server-side Firestore initialization
function getDb() {
    if (!getApps().length) {
        initializeApp(firebaseConfig);
    }
    return getFirestore(getApp());
}

const TestConnectionInputSchema = z.string().describe("The ID of the OLT to test.");
const TestConnectionOutputSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});

export type TestConnectionOutput = z.infer<typeof TestConnectionOutputSchema>;

// SNMP Get function wrapped in a promise
function snmpGet(session: any, oids: string[]): Promise<any[]> {
    return new Promise((resolve, reject) => {
        session.get(oids, (error: any, varbinds: any[]) => {
            session.close();
            if (error) {
                return reject(error);
            }
            // Check for errors in varbinds
            for (const varbind of varbinds) {
                if (snmp.isVarbindError(varbind)) {
                    return reject(snmp.varbindError(varbind));
                }
            }
            resolve(varbinds);
        });
    });
}

export async function testOltConnection(oltId: string): Promise<TestConnectionOutput> {
  return testOltConnectionFlow(oltId);
}

const testOltConnectionFlow = ai.defineFlow(
  {
    name: 'testOltConnectionFlow',
    inputSchema: TestConnectionInputSchema,
    outputSchema: TestConnectionOutputSchema,
  },
  async (oltId) => {
    const firestore = getDb();
    
    const oltRef = doc(firestore, 'olts', oltId);
    const oltSnap = await getDoc(oltRef);

    if (!oltSnap.exists()) {
        return { success: false, message: `OLT with ID ${oltId} not found.` };
    }

    const olt = oltSnap.data() as Olt;

    console.log(`Testing connection to OLT: ${olt.name} at ${olt.ipAddress}...`);
    
    const sessionOptions: any = {
      port: 161,
      retries: 1,
      timeout: 5000, // 5 seconds
      version: snmp.Version2c
    };

    const session = snmp.createSession(olt.ipAddress, olt.snmpCommunity, sessionOptions);

    // We will try to get the system name OID
    const sysNameOid = "1.3.6.1.2.1.1.5.0";

    try {
        const varbinds = await snmpGet(session, [sysNameOid]);
        const sysName = varbinds[0].value.toString();
        return {
            success: true,
            message: `Connection successful! Device name: ${sysName}`
        };
    } catch (error: any) {
        console.error(`SNMP Test Error for OLT ${olt.name}: ${error.message}`);
        let errorMessage = `Connection failed: ${error.message}.`;
        if (error.message.toLowerCase().includes('timeout')) {
            errorMessage += ' Please check the IP address and ensure the device is reachable and SNMP is enabled.';
        } else if (error.message.toLowerCase().includes('authorization')) {
            errorMessage += ' Please check the SNMP Community string.';
        }
        return {
            success: false,
            message: errorMessage,
        };
    }
  }
);
