export const isImaging = (test: string) => /^(x-ray|ct scan|mri|usg|ecg)$/i.test(test)
export const otp = (id: string) =>
  String([...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9000, 7) + 1000)
