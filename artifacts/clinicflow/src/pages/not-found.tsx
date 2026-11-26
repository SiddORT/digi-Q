import { Card, CardContent } from '@/components/ui/card';
import { AlertCircle } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[var(--dq-bg)]">
      <Card className="w-full max-w-md mx-4">
        <CardContent className="pt-6">
          <div className="flex mb-4 gap-2">
            <AlertCircle className="h-8 w-8 text-[color:var(--feedback-error-icon)]" />
            <h1 className="text-[length:var(--type-section)] font-semibold text-[color:var(--ink)]">
              404 Page Not Found
            </h1>
          </div>

          <p className="mt-4 text-sm text-[color:var(--soft)]">
            Did you forget to add the page to the router?
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
