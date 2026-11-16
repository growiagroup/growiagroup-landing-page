import { describe, expect, it } from 'vitest';
import { consultation } from '@/data/consultation';
import { isValid, validateForm } from './validateForm';

const m = consultation.form.fields;
const valid = { name: 'Jana Nováková', email: 'jana@firma.sk', phone: '+421 900 123 456', company: 'Firma s.r.o.' };

describe('validateForm', () => {
  it('accepts a complete, well-formed submission', () => {
    const errors = validateForm(valid);
    expect(errors).toEqual({});
    expect(isValid(errors)).toBe(true);
  });

  it('rejects empty and whitespace-only name/company', () => {
    expect(validateForm({ ...valid, name: '' }).name).toBe(m.name.error);
    expect(validateForm({ ...valid, name: '   ' }).name).toBe(m.name.error);
    expect(validateForm({ ...valid, name: 'J' }).name).toBe(m.name.error);
    expect(validateForm({ ...valid, company: ' ' }).company).toBe(m.company.error);
  });

  it('distinguishes empty email from malformed email', () => {
    expect(validateForm({ ...valid, email: '' }).email).toBe(m.email.errorEmpty);
    expect(validateForm({ ...valid, email: '   ' }).email).toBe(m.email.errorEmpty);
    expect(validateForm({ ...valid, email: 'meno@firma' }).email).toBe(m.email.errorFormat);
    expect(validateForm({ ...valid, email: 'meno firma.sk' }).email).toBe(m.email.errorFormat);
    expect(validateForm({ ...valid, email: 'meno@firma.s' }).email).toBe(m.email.errorFormat);
  });

  it('accepts email with surrounding whitespace and subdomains', () => {
    expect(validateForm({ ...valid, email: '  meno@mail.firma.sk ' })).toEqual({});
  });

  it('distinguishes empty phone from malformed phone', () => {
    expect(validateForm({ ...valid, phone: '' }).phone).toBe(m.phone.errorEmpty);
    expect(validateForm({ ...valid, phone: '   ' }).phone).toBe(m.phone.errorEmpty);
    expect(validateForm({ ...valid, phone: '0900 123' }).phone).toBe(m.phone.errorFormat);
    expect(validateForm({ ...valid, phone: 'zavolajte mi' }).phone).toBe(m.phone.errorFormat);
    expect(validateForm({ ...valid, phone: '0900 123 456 x' }).phone).toBe(m.phone.errorFormat);
  });

  it('accepts common Slovak phone formats', () => {
    expect(validateForm({ ...valid, phone: '0900123456' })).toEqual({});
    expect(validateForm({ ...valid, phone: ' +421 900 123 456 ' })).toEqual({});
    expect(validateForm({ ...valid, phone: '+421 (2) 123-456-789' })).toEqual({});
  });

  it('reports all invalid fields at once', () => {
    const errors = validateForm({ name: '', email: 'meno@firma', phone: '', company: '' });
    expect(Object.keys(errors).sort()).toEqual(['company', 'email', 'name', 'phone']);
    expect(isValid(errors)).toBe(false);
  });
});
