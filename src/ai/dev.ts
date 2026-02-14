'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/predict-network-outage.ts';
import '@/ai/flows/detect-pending-onus.ts';
import '@/ai/flows/test-olt-connection.ts';
