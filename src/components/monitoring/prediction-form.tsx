'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { getOutagePrediction } from '@/app/actions';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Terminal } from 'lucide-react';
import { PredictionResult } from './prediction-result';

const initialState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? 'Analyzing...' : 'Predict Outage'}
    </Button>
  );
}

export function PredictionForm() {
  const [state, formAction] = useFormState(getOutagePrediction, initialState);

  return (
    <div>
      <form action={formAction}>
        <Card>
          <CardHeader>
            <CardTitle>Predictive Network Analysis</CardTitle>
            <CardDescription>
              Input current and historical network data to predict potential outages. The AI will analyze the data and provide insights.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="currentOnuStatus">Current ONU Status</Label>
                <Textarea id="currentOnuStatus" name="currentOnuStatus" placeholder="e.g., '15 ONUs in Area C flapping, high CRC errors reported.'" />
                {state?.formErrors?.currentOnuStatus && <p className="text-sm text-destructive">{state.formErrors.currentOnuStatus[0]}</p>}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="currentTrafficData">Current Traffic Data</Label>
                <Textarea id="currentTrafficData" name="currentTrafficData" placeholder="e.g., 'Unusual traffic spike from 2 AM to 4 AM on PON 3.'" />
                {state?.formErrors?.currentTrafficData && <p className="text-sm text-destructive">{state.formErrors.currentTrafficData[0]}</p>}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="currentBandwidthUsage">Current Bandwidth Usage</Label>
                <Textarea id="currentBandwidthUsage" name="currentBandwidthUsage" placeholder="e.g., 'Core link to Surabaya at 95% capacity for the last 3 hours.'" />
                {state?.formErrors?.currentBandwidthUsage && <p className="text-sm text-destructive">{state.formErrors.currentBandwidthUsage[0]}</p>}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="historicalOutageData">Historical Outage Data</Label>
                <Textarea id="historicalOutageData" name="historicalOutageData" placeholder="e.g., 'Last week, power failure in Area C caused a 2-hour outage.'" />
                {state?.formErrors?.historicalOutageData && <p className="text-sm text-destructive">{state.formErrors.historicalOutageData[0]}</p>}
              </div>
              <div className="grid gap-2 sm:col-span-2">
                <Label htmlFor="historicalPerformanceData">Historical Performance Data</Label>
                <Textarea id="historicalPerformanceData" name="historicalPerformanceData" placeholder="e.g., 'Average latency has increased by 20ms in the last month for customers on OLT-BDG-01.'" />
                {state?.formErrors?.historicalPerformanceData && <p className="text-sm text-destructive">{state.formErrors.historicalPerformanceData[0]}</p>}
              </div>
            </div>
            {state?.errorMessage && (
              <Alert variant="destructive">
                <Terminal className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{state.errorMessage}</AlertDescription>
              </Alert>
            )}
          </CardContent>
          <CardFooter>
            <SubmitButton />
          </CardFooter>
        </Card>
      </form>
      {state.data && <PredictionResult data={state.data} />}
    </div>
  );
}
