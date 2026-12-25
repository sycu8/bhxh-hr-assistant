export function publicSource(value?: string | null) {
  return value && /^(?:https?:\/\/|\/(?![\/\\]))/i.test(value)
    ? value
    : undefined;
}
