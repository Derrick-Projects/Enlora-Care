import { Bot, Info } from 'lucide-react';
import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';

interface AITransparencyBadgeProps {
  onExplainClick?: () => void;
  context?: string;
}

export function AITransparencyBadge({ onExplainClick, context = "general" }: AITransparencyBadgeProps) {
  const [showInfo, setShowInfo] = useState(false);

  return (
    <>
      <Dialog open={showInfo} onOpenChange={setShowInfo}>
        <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Bot className="size-5 text-purple-600" />
              About AI-Generated Content
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4 prose prose-sm max-w-none text-slate-800">
            <div className="p-4 bg-amber-50 border border-amber-300 rounded-lg">
              <p className="text-sm text-amber-900">
                <strong>⚠️ Important:</strong> This suggestion was generated using AI and may contain errors.
                It does not replace clinical advice. Please consult your doctor for all medical decisions.
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-700"><strong>How this works:</strong></p>
              <ul className="text-sm text-slate-600 space-y-1 list-disc list-inside">
                <li>AI analyzes your symptom logs and fatigue scores</li>
                <li>Patterns are compared with clinical guidelines</li>
                <li>Suggestions are personalized to your preferences</li>
                <li>All outputs are reviewed against safety rules</li>
              </ul>
            </div>

            <div>
              <p className="text-sm text-slate-700"><strong>Limitations:</strong></p>
              <ul className="text-sm text-slate-600 space-y-1 list-disc list-inside">
                <li>AI cannot diagnose medical conditions</li>
                <li>May not account for all your individual factors</li>
                <li>Should never replace professional medical advice</li>
              </ul>
            </div>

            {onExplainClick && (
              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  setShowInfo(false);
                  onExplainClick();
                }}
              >
                Why am I seeing this specific suggestion?
              </Button>
            )}

            <Button className="w-full bg-blue-600 hover:bg-blue-700" onClick={() => setShowInfo(false)}>
              I Understand
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
