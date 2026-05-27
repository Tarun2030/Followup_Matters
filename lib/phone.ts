export function normalizePhone(raw: string): string {
  // Step 1: Strip all non-digit characters
  let digits = raw.replace(/\D/g, '')

  // Step 2: If starts with 0, drop the leading 0
  if (digits.startsWith('0')) {
    digits = digits.slice(1)
  }

  // Step 3: If 10 digits, prepend 91
  if (digits.length === 10) {
    digits = '91' + digits
  }

  // Step 4: Prepend +
  const result = '+' + digits

  // Step 5: Validate: must be +91 followed by exactly 10 digits
  if (!/^\+91\d{10}$/.test(result)) {
    throw new Error(`Invalid Indian phone number: ${raw}`)
  }

  return result
}
