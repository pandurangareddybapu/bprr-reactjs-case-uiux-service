import { translateValidationMessage } from '@cm/localization';
import { useT } from '@cm/localization/react';
import {
  Box,
  Checkbox,
  Chip,
  FormControl,
  FormControlLabel,
  FormHelperText,
  InputLabel,
  ListItemText,
  MenuItem,
  OutlinedInput,
  Select,
  Switch,
  TextField,
  type TextFieldProps,
} from '@mui/material';
import { useId } from 'react';
import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

export interface Option<V extends string = string> {
  value: V;
  label: string;
}

type BaseProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  helperText?: string;
  required?: boolean;
  disabled?: boolean;
};

/** Translated, announced field error (aria-describedby wired by MUI). */
export function useFieldError(message: string | undefined) {
  const t = useT();
  return translateValidationMessage(t, message);
}

export function FormTextField<T extends FieldValues>({
  control,
  name,
  label,
  helperText,
  required,
  disabled,
  ...rest
}: BaseProps<T> & Omit<TextFieldProps, 'name' | 'label'>) {
  const t = useT();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <TextField
          {...rest}
          {...field}
          value={field.value ?? ''}
          label={label}
          required={required}
          disabled={disabled}
          error={!!fieldState.error}
          helperText={translateValidationMessage(t, fieldState.error?.message) ?? helperText}
          slotProps={{
            ...rest.slotProps,
            htmlInput: {
              'aria-invalid': !!fieldState.error,
              ...(rest.slotProps?.htmlInput as object),
            },
          }}
        />
      )}
    />
  );
}

export function FormSelect<T extends FieldValues, V extends string = string>({
  control,
  name,
  label,
  options,
  helperText,
  required,
  disabled,
  emptyLabel,
}: BaseProps<T> & { options: Option<V>[]; emptyLabel?: string }) {
  const t = useT();
  const id = useId();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FormControl
          fullWidth
          size="small"
          error={!!fieldState.error}
          required={required}
          disabled={disabled}
        >
          <InputLabel id={`${id}-label`}>{label}</InputLabel>
          <Select
            labelId={`${id}-label`}
            id={id}
            label={label}
            value={field.value ?? ''}
            onChange={(e) => field.onChange(e.target.value === '' ? null : e.target.value)}
            onBlur={field.onBlur}
            inputRef={field.ref}
            aria-describedby={`${id}-help`}
          >
            {emptyLabel !== undefined && (
              <MenuItem value="">
                <em>{emptyLabel}</em>
              </MenuItem>
            )}
            {options.map((o) => (
              <MenuItem key={o.value} value={o.value}>
                {o.label}
              </MenuItem>
            ))}
          </Select>
          <FormHelperText id={`${id}-help`}>
            {translateValidationMessage(t, fieldState.error?.message) ?? helperText}
          </FormHelperText>
        </FormControl>
      )}
    />
  );
}

export function FormSwitch<T extends FieldValues>({
  control,
  name,
  label,
  disabled,
}: BaseProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <FormControlLabel
          control={
            <Switch
              checked={!!field.value}
              onChange={(e) => field.onChange(e.target.checked)}
              slotProps={{ input: { ref: field.ref } }}
              disabled={disabled}
            />
          }
          label={label}
        />
      )}
    />
  );
}

/** Uncontrolled multi-select used by filter panels (value is a string[]). */
export function MultiSelect<V extends string>({
  label,
  options,
  value,
  onChange,
  size = 'small',
  minWidth = 180,
}: {
  label: string;
  options: Option<V>[];
  value: V[];
  onChange: (next: V[]) => void;
  size?: 'small' | 'medium';
  minWidth?: number;
}) {
  const id = useId();
  const byValue = new Map(options.map((o) => [o.value, o.label]));
  return (
    <FormControl size={size} sx={{ minWidth }}>
      <InputLabel id={`${id}-label`}>{label}</InputLabel>
      <Select
        multiple
        labelId={`${id}-label`}
        value={value}
        onChange={(e) =>
          onChange(
            (typeof e.target.value === 'string'
              ? e.target.value.split(',')
              : e.target.value) as V[],
          )
        }
        input={<OutlinedInput label={label} />}
        renderValue={(selected) => (
          <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'nowrap', overflow: 'hidden' }}>
            {selected.slice(0, 2).map((v) => (
              <Chip key={v} label={byValue.get(v) ?? v} size="small" />
            ))}
            {selected.length > 2 && <Chip label={`+${selected.length - 2}`} size="small" />}
          </Box>
        )}
      >
        {options.map((o) => (
          <MenuItem key={o.value} value={o.value}>
            <Checkbox checked={value.includes(o.value)} size="small" />
            <ListItemText primary={o.label} />
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
