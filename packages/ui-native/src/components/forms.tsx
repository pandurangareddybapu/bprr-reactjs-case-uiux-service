import { translateValidationMessage } from '@cm/localization';
import { useT } from '@cm/localization/react';
import { View } from 'react-native';
import {
  HelperText,
  SegmentedButtons,
  Text,
  TextInput,
  type TextInputProps,
} from 'react-native-paper';
import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

type Base<T extends FieldValues> = { control: Control<T>; name: FieldPath<T>; label: string };

/** Paper TextInput bound to React Hook Form, with translated, announced errors. */
export function FormTextField<T extends FieldValues>({
  control,
  name,
  label,
  ...rest
}: Base<T> & Omit<TextInputProps, 'label' | 'value' | 'onChangeText'>) {
  const t = useT();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const error = translateValidationMessage(t, fieldState.error?.message);
        return (
          <View>
            <TextInput
              mode="outlined"
              {...rest}
              label={label}
              value={field.value ?? ''}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={!!error}
              accessibilityLabel={label}
              accessibilityHint={error}
            />
            <HelperText type="error" visible={!!error} accessibilityLiveRegion="polite">
              {error}
            </HelperText>
          </View>
        );
      }}
    />
  );
}

/** Single choice from a small set (priority, channel) using segmented buttons. */
export function FormSegmented<T extends FieldValues>({
  control,
  name,
  label,
  options,
}: Base<T> & { options: { value: string; label: string }[] }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <View style={{ gap: 6 }}>
          <Text variant="labelLarge">{label}</Text>
          <SegmentedButtons
            value={field.value}
            onValueChange={field.onChange}
            buttons={options.map((o) => ({
              value: o.value,
              label: o.label,
              accessibilityLabel: `${label}: ${o.label}`,
            }))}
            density="small"
          />
        </View>
      )}
    />
  );
}
