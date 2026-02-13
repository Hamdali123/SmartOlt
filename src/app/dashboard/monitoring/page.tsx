import { PredictionForm } from '@/components/monitoring/prediction-form';
import {
  getOutagePrediction
} from "@/app/actions";

export default function MonitoringPage() {
  return (
    <div className="container mx-auto py-4">
      <PredictionForm />
    </div>
  );
}
