export class PhoneNumberService {
  private static readonly COUNTRY_CODE = '+254';
  private static readonly OPERATOR_CODES = ['70', '71', '72', '73', '74', '75', '76', '77', '78', '79'];
  
  static generateBlockPayNumber(): string {
    // Generate a unique BlockPay number with Kenya country code
    const operatorCode = this.OPERATOR_CODES[Math.floor(Math.random() * this.OPERATOR_CODES.length)];
    const randomDigits = Math.floor(Math.random() * 10000000).toString().padStart(7, '0');
    
    return `${this.COUNTRY_CODE}${operatorCode}${randomDigits}`;
  }

  static validatePhoneNumber(phoneNumber: string): boolean {
    // Remove any whitespace and normalize
    const cleaned = phoneNumber.replace(/\s+/g, '');
    
    // Check if it starts with +254 or 254 or 0
    const patterns = [
      /^\+254[7][0-9]{8}$/,  // +254XXXXXXXX
      /^254[7][0-9]{8}$/,    // 254XXXXXXXX
      /^0[7][0-9]{8}$/       // 0XXXXXXXXX
    ];
    
    return patterns.some(pattern => pattern.test(cleaned));
  }

  static normalizePhoneNumber(phoneNumber: string): string {
    // Remove whitespace
    let cleaned = phoneNumber.replace(/\s+/g, '');
    
    // Convert to international format
    if (cleaned.startsWith('0')) {
      cleaned = this.COUNTRY_CODE + cleaned.substring(1);
    } else if (cleaned.startsWith('254')) {
      cleaned = '+' + cleaned;
    } else if (!cleaned.startsWith('+254')) {
      cleaned = this.COUNTRY_CODE + cleaned;
    }
    
    return cleaned;
  }

  static formatPhoneNumber(phoneNumber: string): string {
    const normalized = this.normalizePhoneNumber(phoneNumber);
    // Format as +254 XXX XXX XXX
    return normalized.replace(/(\+254)(\d{3})(\d{3})(\d{3})/, '$1 $2 $3 $4');
  }
}
