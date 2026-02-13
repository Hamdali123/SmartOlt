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
import { Terminal, Lightbulb } from 'lucide-react';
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
              The AI will automatically fetch the current network health from the database. Add any other relevant observations below.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6">
             <div className="grid gap-2">
                <Label htmlFor="additionalObservations">Additional Observations (Optional)</Label>
                <Textarea id="additionalObservations" name="additionalObservations" placeholder="e.g., 'Users are reporting slow speeds in the downtown area.' or 'There was a thunderstorm near OLT-JKT-02 this morning.'" />
                {state?.formErrors?.additionalObservations && <p className="text-sm text-destructive">{state.formErrors.additionalObservations[0]}</p>}
              </div>
              <Alert>
                <Lightbulb className="h-4 w-4" />
                <AlertTitle>How it works</AlertTitle>
                <AlertDescription>
                  When you click predict, the backend automatically retrieves the number of offline ONUs and active alarms from the database to use for its analysis.
                </AlertDescription>
              </Alert>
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
