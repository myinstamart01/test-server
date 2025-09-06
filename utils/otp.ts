export function generateOTP(length: number): string {
    let otp: string = '';
    for (let i: number = 0; i < length; i++) {
        otp += Math.floor(Math.random() * 10); // generates a digit 0–9
    }
    return otp;
}

// Optional: Add more OTP-related utilities
export function isOTPExpired(timestamp: number, expiryMinutes: number = 5): boolean {
    return Date.now() > timestamp + expiryMinutes * 60 * 1000;
}

export function validateOTP(inputOTP: string, storedOTP: string): boolean {
    return inputOTP === storedOTP;
}