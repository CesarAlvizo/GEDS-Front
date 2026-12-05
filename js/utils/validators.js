export const InputSecurity = {
  SQL_INJECTION_PATTERN: /('|"|;|--|\/\*|\*\/|union\s+select|insert\s+into|drop\s+table|exec\(|benchmark\(|sleep\()/i,

  sanitize(value) {
    if (value === null || value === undefined) return '';
    return String(value).replace(/\0/g, '').trim();
  },

  isSuspiciousSql(value) {
    if (!value || typeof value !== 'string') return false;
    return this.SQL_INJECTION_PATTERN.test(value);
  },

  isValidIsoDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(0);
    date.setUTCHours(0, 0, 0, 0);
    date.setUTCFullYear(year, month - 1, day);
    return date.getUTCFullYear() === year
      && date.getUTCMonth() === month - 1
      && date.getUTCDate() === day;
  },

  validateDateRange(fromDate, toDate) {
    const from = this.sanitize(fromDate);
    const to = this.sanitize(toDate);
    if (from && !this.isValidIsoDate(from)) return { valid: false, message: 'La fecha «Desde» no es válida.' };
    if (to && !this.isValidIsoDate(to)) return { valid: false, message: 'La fecha «Hasta» no es válida.' };
    if (from && to && from > to) return { valid: false, message: 'La fecha «Desde» debe ser anterior o igual a «Hasta».' };
    return { valid: true, fromDate: from, toDate: to };
  },

  validateField(inputElement, options = {}) {
    const rawValue = inputElement.value ?? '';
    const cleanValue = this.sanitize(rawValue);
    const { required = false, type = 'text', maxLength = 150, min = null, max = null, integer = false } = options;

    if (required && !cleanValue) {
      return { valid: false, message: 'Este campo es obligatorio' };
    }

    if (cleanValue && cleanValue.length > maxLength) {
      return { valid: false, message: `No puede superar ${maxLength} caracteres` };
    }

    if (type === 'number' && cleanValue !== '') {
      const num = Number(cleanValue);
      if (isNaN(num)) {
        return { valid: false, message: 'Debe ingresar un valor numérico válido' };
      }
      if (integer && !Number.isInteger(num)) {
        return { valid: false, message: 'Debe ingresar un número entero válido' };
      }
      if (min !== null && num < min) {
        return { valid: false, message: `El valor no puede ser menor a ${min}` };
      }
      if (max !== null && num > max) {
        return { valid: false, message: `El valor no puede superar ${max}` };
      }
    }

    if (type === 'date' && cleanValue) {
      if (!this.isValidIsoDate(cleanValue)) {
        return { valid: false, message: 'Formato de fecha inválido (AAAA-MM-DD)' };
      }
    }

    return { valid: true, value: cleanValue };
  }
};

