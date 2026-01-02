import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Lock, Unlock, AlertTriangle, CheckCircle } from "lucide-react";

interface StepProps {
  label: string;
  status: "pending" | "active" | "completed" | "error";
  icon?: React.ReactNode;
}

const Step = ({ label, status, icon }: StepProps) => {
  const variants = {
    pending: { scale: 1, opacity: 0.5, borderColor: "hsl(var(--muted))" },
    active: { scale: 1.05, opacity: 1, borderColor: "hsl(var(--primary))", boxShadow: "0 0 10px hsl(var(--primary)/0.3)" },
    completed: { scale: 1, opacity: 1, borderColor: "hsl(var(--success))" },
    error: { scale: 1, opacity: 1, borderColor: "hsl(var(--destructive))" },
  };

  return (
    <motion.div
      initial="pending"
      animate={status}
      variants={variants}
      className="flex flex-col items-center gap-2 p-4 rounded-lg border-2 bg-card min-w-[120px]"
    >
      <div className={`p-2 rounded-full ${
        status === 'active' ? 'bg-primary/20 text-primary' : 
        status === 'completed' ? 'bg-success/20 text-success' :
        status === 'error' ? 'bg-destructive/20 text-destructive' :
        'bg-muted text-muted-foreground'
      }`}>
        {icon || (status === 'completed' ? <CheckCircle className="h-6 w-6" /> : <div className="h-6 w-6 rounded-full border-2 border-current" />)}
      </div>
      <span className="text-sm font-medium text-center">{label}</span>
    </motion.div>
  );
};

interface ConnectionProps {
  status: "pending" | "active" | "completed";
}

const Connection = ({ status }: ConnectionProps) => {
  return (
    <div className="flex-1 h-[2px] bg-muted relative mx-2 min-w-[50px]">
      {status !== "pending" && (
        <motion.div
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 0.5 }}
          className={`h-full absolute top-0 left-0 ${status === 'active' ? 'bg-primary' : 'bg-success'}`}
        />
      )}
    </div>
  );
};

export const FlowVisualizer = ({ steps, currentStep }: { steps: { label: string, icon?: React.ReactNode }[], currentStep: number }) => {
  return (
    <div className="flex items-center justify-between w-full overflow-x-auto p-4">
      {steps.map((step, index) => (
        <React.Fragment key={index}>
          <Step
            label={step.label}
            icon={step.icon}
            status={
              index < currentStep ? "completed" :
              index === currentStep ? "active" : "pending"
            }
          />
          {index < steps.length - 1 && (
            <Connection
              status={
                index < currentStep ? "completed" :
                index === currentStep ? "active" : "pending"
              }
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );
};
