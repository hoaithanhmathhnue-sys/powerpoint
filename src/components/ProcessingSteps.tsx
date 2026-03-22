import React from 'react';
import { CheckCircle2, Circle, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';

export type StepStatus = 'idle' | 'loading' | 'success' | 'error';

export interface Step {
  id: string;
  title: string;
  description: string;
  status: StepStatus;
}

interface ProcessingStepsProps {
  steps: Step[];
}

export function ProcessingSteps({ steps }: ProcessingStepsProps) {
  return (
    <div className="w-full max-w-md mx-auto">
      <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
        {steps.map((step, index) => {
          const isCurrent = step.status === 'loading';
          const isDone = step.status === 'success';
          const isError = step.status === 'error';

          return (
            <div key={step.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
              {/* Icon */}
              <div
                className={cn(
                  'flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-slate-100 text-slate-500 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2',
                  isCurrent && 'bg-blue-500 text-white border-blue-100 animate-pulse',
                  isDone && 'bg-emerald-500 text-white border-emerald-100',
                  isError && 'bg-red-500 text-white border-red-100'
                )}
              >
                {isCurrent ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : isDone ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : (
                  <Circle className="w-5 h-5" />
                )}
              </div>

              {/* Card */}
              <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center justify-between space-x-2 mb-1">
                  <div className="font-bold text-slate-900">{step.title}</div>
                  <div className={cn(
                    'text-xs font-medium px-2 py-1 rounded-full',
                    isCurrent && 'bg-blue-100 text-blue-700',
                    isDone && 'bg-emerald-100 text-emerald-700',
                    isError && 'bg-red-100 text-red-700',
                    step.status === 'idle' && 'bg-slate-100 text-slate-500'
                  )}>
                    {isCurrent ? 'Đang xử lý' : isDone ? 'Hoàn thành' : isError ? 'Lỗi' : 'Chờ'}
                  </div>
                </div>
                <div className="text-slate-500 text-sm">{step.description}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
