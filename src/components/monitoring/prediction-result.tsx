'use client';

import type { PredictNetworkOutageOutput } from '@/ai/flows/predict-network-outage';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { AlertCircle, ShieldCheck, ListChecks, ChevronsRight } from 'lucide-react';

const getPredictionBadge = (prediction: 'High' | 'Medium' | 'Low' | 'None') => {
  switch (prediction) {
    case 'High':
      return <Badge variant="destructive" className="text-lg px-4 py-1">{prediction}</Badge>;
    case 'Medium':
      return <Badge className="bg-yellow-500 text-white hover:bg-yellow-600 text-lg px-4 py-1">{prediction}</Badge>;
    case 'Low':
      return <Badge className="bg-blue-500 text-white hover:bg-blue-600 text-lg px-4 py-1">{prediction}</Badge>;
    default:
      return <Badge className="bg-green-500 text-white hover:bg-green-600 text-lg px-4 py-1">None</Badge>;
  }
};

export function PredictionResult({ data }: { data: PredictNetworkOutageOutput }) {
  const confidencePercent = Math.round(data.confidenceScore * 100);

  return (
    <Card className="mt-6 animate-in fade-in-50">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Prediction Analysis Result</span>
          {getPredictionBadge(data.outagePrediction)}
        </CardTitle>
        <CardDescription>
          The AI has analyzed the provided data and generated the following prediction.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6">
        <div>
          <h3 className="text-sm font-medium mb-2">Confidence Score</h3>
          <div className="flex items-center gap-4">
            <Progress value={confidencePercent} className="w-full" />
            <span className="font-bold text-lg">{confidencePercent}%</span>
          </div>
        </div>

        <div className="p-4 bg-secondary/50 rounded-lg">
            <h3 className="font-semibold mb-1">Potential Impact</h3>
            <p className="text-sm text-muted-foreground">{data.potentialImpact}</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {data.identifiedRiskFactors && data.identifiedRiskFactors.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-semibold flex items-center gap-2"><AlertCircle className="h-5 w-5 text-destructive"/>Identified Risk Factors</h3>
              <ul className="space-y-2 text-sm">
                {data.identifiedRiskFactors.map((factor, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <ChevronsRight className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                    <span>{factor}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {data.preventiveMeasures && data.preventiveMeasures.length > 0 && (
            <div className="space-y-3">
                <h3 className="font-semibold flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-green-600"/>Suggested Preventive Measures</h3>
              <ul className="space-y-2 text-sm">
                {data.preventiveMeasures.map((measure, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <ListChecks className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                    <span>{measure}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
