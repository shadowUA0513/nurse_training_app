import { TextInput, type TextInputProps } from '@mantine/core'
import { formatPhoneLocal, phoneDigits } from '../lib/format'

/** Uzbek phone input: fixed +998 prefix, value is the 9 local digits. */
export default function PhoneInput({
  value,
  onChange,
  ...rest
}: Omit<TextInputProps, 'value' | 'onChange'> & { value: string; onChange: (digits: string) => void }) {
  return (
    <TextInput
      {...rest}
      type="tel"
      inputMode="numeric"
      autoComplete="tel"
      placeholder="90 123 45 67"
      leftSection={<span style={{ fontWeight: 600, fontSize: 'var(--input-fz)', color: 'var(--mantine-color-text)' }}>+998</span>}
      leftSectionWidth={56}
      value={formatPhoneLocal(value)}
      onChange={(e) => onChange(phoneDigits(e.currentTarget.value))}
      onPaste={(e) => {
        e.preventDefault()
        onChange(phoneDigits(e.clipboardData.getData('text')))
      }}
    />
  )
}
