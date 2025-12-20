import React from 'react';
import InputMask from 'react-input-mask';

export const PhoneInput = ({ value, onChange, className, placeholder }) => (
  <InputMask
    mask="9999999999"
    value={value}
    onChange={onChange}
    className={className}
    placeholder={placeholder || "Enter phone number"}
  />
);

export const CardInput = ({ value, onChange, className }) => (
  <InputMask
    mask="9999 9999 9999 9999"
    value={value}
    onChange={onChange}
    className={className}
    placeholder="Card number"
  />
);

export default PhoneInput;
