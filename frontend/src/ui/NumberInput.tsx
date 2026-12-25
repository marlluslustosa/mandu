import { useState, type InputHTMLAttributes } from 'react'

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'min' | 'max' | 'type'> & { value: number; min: number; max: number; /** Aceita casas decimais. */ decimal?: boolean; onChange(v: number): void }

/** Campo de número que pode ficar vazio enquanto se digita outro. Vale o que couber nos limites; ao sair, o que está escrito é o que será usado. */
export function NumberInput({ value, min, max, decimal, onChange, onBlur, ...rest }: Props) {
  const [text, setText] = useState<string | null>(null)
  const read = (s: string): number | null => {
    const v = s.trim() === '' ? NaN : Number(s)
    return Number.isFinite(v) ? (decimal ? v : Math.round(v)) : null
  }
  return (
    <input
      {...rest} type="number" min={min} max={max} value={text ?? value}
      onChange={(e) => {
        setText(e.target.value)
        const v = read(e.target.value)
        if (v !== null && v >= min && v <= max) onChange(v)
      }}
      onBlur={(e) => {
        const v = text === null ? null : read(text)
        if (v !== null) onChange(Math.min(max, Math.max(min, v)))
        setText(null)
        onBlur?.(e)
      }}
    />
  )
}
