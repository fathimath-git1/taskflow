// Client-side validation and error-message helpers shared by the login and
// signup forms. Keeping these here (rather than duplicated in each form)
// means the "what counts as a valid email/password" rules only live once.

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

const MIN_PASSWORD_LENGTH = 8;

export function passwordError(password: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  return null;
}

// Supabase Auth errors come back as plain-English messages already, but a
// few are worth rephrasing for clarity or to avoid leaking implementation
// details. Anything unrecognized is shown as-is.
export function friendlyAuthError(message: string): string {
  const m = message.toLowerCase();

  if (m.includes("invalid login credentials")) {
    return "Incorrect email or password.";
  }
  if (m.includes("already registered") || m.includes("already exists")) {
    return "An account with this email already exists. Try logging in instead.";
  }
  if (m.includes("email not confirmed")) {
    return "Please confirm your email address before signing in.";
  }
  if (m.includes("password should be at least") || m.includes("weak")) {
    return "Please choose a stronger password.";
  }
  if (m.includes("rate limit") || m.includes("too many")) {
    return "Too many attempts. Please wait a moment and try again.";
  }
  if (m.includes("fetch") || m.includes("network")) {
    return "Network error — check your connection and try again.";
  }

  return message;
}
