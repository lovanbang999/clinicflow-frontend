export const validateEmail = (email: string): boolean => {
  return /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(email);
};

export const validatePassword = (password: string): boolean => {
  return password.length >= 6;
};

/**
 * Validate phone number (Vietnamese format)
 * Supports: 0912345678, +84912345678, 84912345678
 */
export const validatePhone = (phone: string): boolean => {
  const phoneRegex = /^(\+84|84|0)[0-9]{9}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
};

/**
 * Validate full name (minimum 2 characters)
 */
export const validateFullName = (name: string): boolean => {
  return name.trim().length >= 2;
};
