(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ArvenValidators = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  /**
   * Strictly validate an Indian 10-digit mobile/WhatsApp number.
   * Strips spaces, dashes, parentheses, dots, and leading +91 / 91 / 0 prefixes.
   * Requires 10 digits starting with 6, 7, 8, or 9 and rejects 10 identical digits.
   */
  function validateIndianMobile(rawInput) {
    const raw = String(rawInput || '').trim();
    if (!raw) {
      return {
        valid: false,
        normalized: '',
        digits10: '',
        error: 'Enter your 10-digit Indian mobile / WhatsApp number.',
      };
    }

    // Reject if alphabetic characters are mixed in
    if (/[a-zA-Z]/.test(raw)) {
      return {
        valid: false,
        normalized: '',
        digits10: '',
        error: 'Mobile number cannot contain letters. Enter 10 digits starting with 6–9.',
      };
    }

    let digits = raw.replace(/[\s\-().+]/g, '');

    if (/^0091\d{10}$/.test(digits)) {
      digits = digits.slice(4);
    } else if (/^91\d{10}$/.test(digits)) {
      digits = digits.slice(2);
    } else if (/^0\d{10}$/.test(digits)) {
      digits = digits.slice(1);
    }

    if (!/^\d{10}$/.test(digits)) {
      return {
        valid: false,
        normalized: '',
        digits10: '',
        error: 'Enter a valid 10-digit Indian mobile number (e.g., 9876543210).',
      };
    }

    if (!/^[6-9]/.test(digits)) {
      return {
        valid: false,
        normalized: '',
        digits10: '',
        error: 'Indian mobile numbers must start with 6, 7, 8, or 9.',
      };
    }

    if (/^(\d)\1{9}$/.test(digits)) {
      return {
        valid: false,
        normalized: '',
        digits10: '',
        error: 'Please enter a real mobile number, not repeated digits.',
      };
    }

    return {
      valid: true,
      normalized: `+91${digits}`,
      digits10: digits,
      error: '',
    };
  }

  /**
   * Validate a person name or shop/business name.
   * Rejects blank, <2 char, or pure numeric strings like "3432432".
   */
  function validatePersonOrShopName(rawInput, label = 'Name') {
    const clean = String(rawInput || '').trim().replace(/\s+/g, ' ');
    if (clean.length < 2) {
      return {
        valid: false,
        value: clean,
        error: `${label} must be at least 2 characters.`,
      };
    }
    if (!/[a-zA-Z\u0900-\u097F]/.test(clean)) {
      return {
        valid: false,
        value: clean,
        error: `${label} must include letters (numeric-only values like "${clean}" are not allowed).`,
      };
    }
    if (clean.length > 80) {
      return {
        valid: false,
        value: clean,
        error: `${label} must be 80 characters or fewer.`,
      };
    }
    return { valid: true, value: clean, error: '' };
  }

  /**
   * Validate City & State / Pincode field.
   */
  function validateLocation(rawInput) {
    const clean = String(rawInput || '').trim().replace(/\s+/g, ' ');
    if (clean.length < 2) {
      return {
        valid: false,
        value: clean,
        error: 'Enter your City & State or 6-digit Pincode.',
      };
    }
    if (/^\d+$/.test(clean) && !/^[1-9]\d{5}$/.test(clean)) {
      return {
        valid: false,
        value: clean,
        error: 'If entering a pincode alone, provide a valid 6-digit Indian pincode.',
      };
    }
    return { valid: true, value: clean, error: '' };
  }

  function validateEmail(rawInput) {
    const clean = String(rawInput || '').trim();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean);
    return {
      valid: ok,
      value: clean.toLowerCase(),
      error: ok ? '' : 'Enter a valid email address.',
    };
  }

  /**
   * Validate either an Indian 10-digit mobile number or an email address (used in Hardware Waitlist).
   */
  function validateMobileOrEmail(rawInput) {
    const clean = String(rawInput || '').trim();
    if (!clean) {
      return {
        valid: false,
        kind: '',
        value: '',
        error: 'Enter a valid 10-digit Indian mobile number or email address.',
      };
    }
    if (clean.includes('@')) {
      const emailRes = validateEmail(clean);
      return {
        valid: emailRes.valid,
        kind: 'email',
        value: emailRes.value,
        error: emailRes.error,
      };
    }
    const phoneRes = validateIndianMobile(clean);
    return {
      valid: phoneRes.valid,
      kind: 'mobile',
      value: phoneRes.normalized,
      error: phoneRes.error,
    };
  }

  return {
    validateIndianMobile,
    validatePersonOrShopName,
    validateLocation,
    validateEmail,
    validateMobileOrEmail,
  };
});
