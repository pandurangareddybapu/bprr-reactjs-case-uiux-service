import { CASE_STATUS_META, WORKFLOW_STEPS, workflowStepIndex, type CaseStatus } from '@cm/domain';
import { useT } from '@cm/localization/react';
import { Step, StepLabel, Stepper, Typography, useMediaQuery, useTheme } from '@mui/material';

/** Case lifecycle stepper; side states (escalated / pending) annotate the current step. */
export function WorkflowStepper({ status }: { status: CaseStatus }) {
  const t = useT();
  const theme = useTheme();
  const narrow = !useMediaQuery(theme.breakpoints.up('sm'));
  const active = workflowStepIndex(status);
  const sideState = !WORKFLOW_STEPS.includes(status);
  return (
    <Stepper
      activeStep={CASE_STATUS_META[status].terminal ? WORKFLOW_STEPS.length : active}
      orientation={narrow ? 'vertical' : 'horizontal'}
      alternativeLabel={!narrow}
      aria-label={t('cases.workflow')}
    >
      {WORKFLOW_STEPS.map((step, i) => (
        <Step key={step} completed={i < active || CASE_STATUS_META[status].terminal}>
          <StepLabel
            error={sideState && i === active && status === 'ESCALATED'}
            optional={
              sideState && i === active ? (
                <Typography variant="caption">{t(`enums.caseStatus.${status}`)}</Typography>
              ) : undefined
            }
          >
            {t(`enums.caseStatus.${step}`)}
          </StepLabel>
        </Step>
      ))}
    </Stepper>
  );
}
